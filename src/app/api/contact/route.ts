import { contactSubmission } from "@/lib/contact-schema";
import { dispatchEnquiry, enforceLimit, getContactConfig, requestAddress, verifyChallenge } from "@/lib/contact-backend";

export const runtime = "nodejs";

function failure(status: number, message: string, details?: Record<string, unknown>, retryAfter?: number) {
  return Response.json({ ok: false, message, ...details }, {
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

export async function POST(req: Request) {
  const url = new URL(req.url);
  const incomingHost = req.headers.get("host") || url.host;
  const allowedOrigin = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : url.protocol + "//" + incomingHost;
  if (req.headers.get("origin") !== allowedOrigin) return failure(403, "Submit enquiries from the contact page.");
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return failure(415, "The enquiry must use JSON.");
  }
  let input: unknown;
  try {
    const body = await readLimitedBody(req);
    if (body === null) return failure(413, "The enquiry is too large.");
    input = JSON.parse(body);
  } catch {
    return failure(400, "The enquiry could not be read.");
  }
  const parsed = contactSubmission.safeParse(input);
  if (!parsed.success) return failure(422, "Check the highlighted fields and try again.", { fields: parsed.error.flatten().fieldErrors });
  const config = getContactConfig();
  if (!config.success) return failure(503, "Online enquiries are temporarily unavailable.");
  const { token, ...data } = parsed.data;
  const address = requestAddress(req.headers);
  try {
    if (!await enforceLimit(config.data, "source", address || "unavailable", address ? 8 : 60, 600)) {
      return failure(429, "Too many attempts. Try again in ten minutes.", undefined, 600);
    }
    if (!await verifyChallenge(token, address, config.data, new URL(allowedOrigin).hostname)) {
      return failure(403, "Complete the security check and try again.");
    }
    if (!await enforceLimit(config.data, "email", data.email.toLowerCase(), 4, 600)) {
      return failure(429, "Too many attempts. Try again in ten minutes.", undefined, 600);
    }
    const reference = await dispatchEnquiry(config.data, data);
    return Response.json({ ok: true, reference }, { status: 202, headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("Contact submission dependency failed");
    return failure(503, "The enquiry could not be confirmed. Please retry.", undefined, 10);
  }
}
