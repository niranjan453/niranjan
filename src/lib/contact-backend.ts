import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { Resend } from "resend";
import { personal } from "@/data/personal";
import { z } from "zod";
import { renderEmails, renderResumeEmails } from "./email";
import { resumeAttachments } from "./resumes";
import type { ContactFields, ResumeFields } from "./contact-schema";

const configSchema = z.object({
  apiKey: z.string().min(1),
  recipient: z.email(),
  sender: z.email(),
  turnstileSecret: z.string().min(1),
  redisUrl: z.url({ protocol: /^https$/ }),
  redisToken: z.string().min(1),
  hashSecret: z.string().min(32),
});

export function getContactConfig() {
  return configSchema.safeParse({
    apiKey: process.env.RESEND_API_KEY,
    recipient: process.env.CONTACT_RECIPIENT_EMAIL || personal.email,
    sender: process.env.CONTACT_SENDER_EMAIL,
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY,
    redisUrl: process.env.CONTACT_REDIS_REST_URL,
    redisToken: process.env.CONTACT_REDIS_REST_TOKEN,
    hashSecret: process.env.CONTACT_HASH_SECRET,
  });
}

export type ContactConfig = z.infer<typeof configSchema>;

export function requestAddress(headers: Headers) {
  const address = process.env.VERCEL === "1" ? headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  return address && isIP(address) ? address : null;
}

export async function verifyChallenge(token: string, address: string | null, config: ContactConfig, hostname: string, action: "contact" | "resume") {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({
      secret: config.turnstileSecret, response: token, ...(address ? { remoteip: address } : {}),
    }),
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Turnstile verification unavailable");
  const result = z.object({ success: z.boolean(), hostname: z.string().optional(), action: z.string().optional() }).parse(await response.json());
  return result.success && result.hostname === hostname && result.action === action;
}

async function redis(config: ContactConfig, command: Array<string | number>) {
  const response = await fetch(config.redisUrl, {
    method: "POST",
    headers: { Authorization: "Bearer " + config.redisToken, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(4500),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Enquiry store unavailable");
  const payload = z.object({ result: z.unknown().optional(), error: z.string().optional() }).parse(await response.json());
  if (payload.error) throw new Error("Enquiry store command failed");
  return payload.result;
}

function digest(config: ContactConfig, value: string) {
  return createHmac("sha256", config.hashSecret).update(value).digest("hex");
}

const count = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; return n";
export async function enforceLimit(config: ContactConfig, scope: string, value: string, limit: number, seconds: number) {
  const key = "nk:limit:" + scope + ":" + digest(config, value);
  const total = z.number().parse(await redis(config, ["EVAL", count, 1, key, seconds]));
  return total <= limit;
}

const reserve = "local v = redis.call('GET', KEYS[1]); if v then return v end; redis.call('SET', KEYS[1], ARGV[1], 'EX', 82800); return ARGV[1]";
type AttachmentSet = NonNullable<Awaited<ReturnType<typeof resumeAttachments>>>;

async function dispatch(
  config: ContactConfig, mode: "contact" | "resume", email: string, identifyingFields: unknown,
  render: (reference: string, timestamp: string) => ReturnType<typeof renderEmails>, attachments?: AttachmentSet,
) {
  const fingerprint = digest(config, JSON.stringify([mode, identifyingFields, attachments?.version]));
  const key = "nk:enquiry:" + fingerprint;
  const serialized = JSON.stringify({ state: "pending", timestamp: new Date().toISOString() });
  const state = z.object({ state: z.enum(["pending", "accepted"]), timestamp: z.iso.datetime() })
    .parse(JSON.parse(z.string().parse(await redis(config, ["EVAL", reserve, 1, key, serialized]))));
  const reference = digest(config, fingerprint + ":" + state.timestamp).slice(0, 16).toUpperCase();
  if (state.state === "accepted") return { reference };

  const emails = render(reference, state.timestamp);
  const from = "NK. <" + config.sender + ">";
  const owner = { from, to: config.recipient, replyTo: email, ...emails.owner };
  const client = { from, to: email, replyTo: config.recipient, ...emails.client };
  const provider = new Resend(config.apiKey);
  const idempotencyKey = "nk-enquiry-" + fingerprint + "-" + state.timestamp;
  if (attachments) {
    // Resend batch sending excludes attachments. Independent stable keys make each leg safe to retry.
    const notification = await provider.emails.send(owner, { idempotencyKey: idempotencyKey + "-owner" });
    if (notification.error || !notification.data?.id) throw new Error("Owner notification was not accepted");
    const acknowledged = await provider.emails.send({ ...client, attachments: attachments.files }, { idempotencyKey: idempotencyKey + "-visitor" });
    if (acknowledged.error || !acknowledged.data?.id) throw new Error("Resume email was not accepted");
  } else {
    const { data: accepted, error } = await provider.batch.send([owner, client], { idempotencyKey });
    if (error || accepted?.data.length !== 2) throw new Error("Enquiry provider did not accept both messages");
  }
  try {
    await redis(config, ["SET", key, JSON.stringify({ ...state, state: "accepted" }), "XX", "KEEPTTL"]);
  } catch {
    console.warn("Portfolio submission accepted; state cache unavailable");
  }
  return { reference };
}

export async function dispatchEnquiry(config: ContactConfig, data: ContactFields) {
  const attachments = data.resume ? await resumeAttachments(data.resume) : undefined;
  if (attachments === null) return null;
  const fields = [data.name, data.email, data.phone || "", data.company || "", data.country || "",
    data.purpose, data.service || "", data.budget || "", data.currency || "", data.timeline || "",
    data.subject, data.description, data.resume || ""];
  return dispatch(config, "contact", data.email, fields, (reference, time) => renderEmails(data, reference, time), attachments);
}

export async function dispatchResume(config: ContactConfig, data: ResumeFields) {
  const attachments = await resumeAttachments(data.resume);
  if (!attachments) return null;
  return dispatch(config, "resume", data.email, [data.name, data.email, data.resume],
    (reference, time) => renderResumeEmails(data, reference, time), attachments);
}
