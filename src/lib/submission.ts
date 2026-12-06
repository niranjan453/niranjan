import { z } from "zod";
import { enforceLimit, getContactConfig, requestAddress, verifyChallenge, type ContactConfig } from "./contact-backend";

type Common = { email: string; token: string };
type Outcome = { reference: string } | null;

function response(status: number, body: Record<string, unknown>, retryAfter?: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

async function readLimitedBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return body + decoder.decode();
      size += value.byteLength;
      if (size > 32_768) {
        void reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function handleSubmission<T extends Common>(
  req: Request, schema: z.ZodType<T>, action: "contact" | "resume",
  dispatch: (config: ContactConfig, data: T) => Promise<Outcome>,
) {
  const reject = (status: number, message: string, details?: Record<string, unknown>, wait?: number) =>
    response(status, { ok: false, message, ...details }, wait);
  const url = new URL(req.url);
  const allowedOrigin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : url.protocol + "//" + (req.headers.get("host") || url.host);
  if (req.headers.get("origin") !== allowedOrigin) return reject(403, "Submit this request from the website.");
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reject(415, "The request must use JSON.");
  }

  let input: unknown;
  try {
    const body = await readLimitedBody(req);
    if (body === null) return reject(413, "The request is too large.");
    input = JSON.parse(body);
  } catch {
    return reject(400, "The request could not be read.");
  }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return reject(422, "Check the highlighted fields and try again.", { fields: z.flattenError(parsed.error).fieldErrors });
  const config = getContactConfig();
  if (!config.success) return reject(503, "Please use the professional email address on the contact page.");

  const address = requestAddress(req.headers);
  try {
    if (!await enforceLimit(config.data, "source", address || "unavailable", address ? 8 : 60, 600)) {
      return reject(429, "Too many attempts. Try again in ten minutes.", undefined, 600);
    }
    if (!await verifyChallenge(parsed.data.token, address, config.data, new URL(allowedOrigin).hostname, action)) {
      return reject(403, "Complete the security check and try again.");
    }
    if (!await enforceLimit(config.data, "email", parsed.data.email.toLowerCase(), 4, 600)) {
      return reject(429, "Too many attempts. Try again in ten minutes.", undefined, 600);
    }
    const result = await dispatch(config.data, parsed.data);
    if (!result) return reject(409, "The selected resume could not be attached. Choose another option or contact me directly.", { fields: { resume: ["This selection includes a PDF that could not be attached."] } });
    return response(202, { ok: true, reference: result.reference });
  } catch {
    console.error("Portfolio submission dependency failed", action);
    return reject(503, "The request could not be confirmed. Try again or use my professional email.", undefined, 10);
  }
}
