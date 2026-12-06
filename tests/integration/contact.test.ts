import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { POST as SEND_RESUME } from "@/app/api/resume/send/route";
import * as resumeFiles from "@/lib/resumes";
import { enquiry, testEnvironment } from "../fixture";

const { send, sendSingle } = vi.hoisted(() => ({ send: vi.fn(), sendSingle: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class { batch = { send }; emails = { send: sendSingle }; },
}));

const origin = "http://localhost:3000";

function request(input: unknown = enquiry, override: Record<string, string> = {}) {
  return new Request(origin + "/api/contact", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...override },
    body: JSON.stringify(input),
  });
}

let counters: Map<string, number>;
let reservations: Map<string, string>;
let challengeAllowed: boolean;
let challengeAction: string;

beforeEach(() => {
  counters = new Map();
  reservations = new Map();
  challengeAllowed = true;
  challengeAction = "contact";
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  for (const [name, value] of Object.entries(testEnvironment)) vi.stubEnv(name, value);
  vi.stubGlobal("fetch", vi.fn(async (input: string, init: RequestInit) => {
    if (input.includes("turnstile")) {
      return Response.json({ success: challengeAllowed, hostname: "localhost", action: challengeAction });
    }
    const [command, scriptOrKey, , key, arg] = JSON.parse(String(init.body));
    if (command === "SET") {
      reservations.set(scriptOrKey, JSON.parse(String(init.body))[2]);
      return Response.json({ result: "OK" });
    }
    if (scriptOrKey.includes("INCR")) {
      const total = (counters.get(key) || 0) + 1;
      counters.set(key, total);
      return Response.json({ result: total });
    }
    const current = reservations.get(key) || arg;
    reservations.set(key, current);
    return Response.json({ result: current });
  }));
  sendSingle.mockResolvedValue({ data: { id: "accepted" }, error: null });
  send.mockResolvedValue({ data: { data: [{ id: "owner-message" }, { id: "client-message" }] }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  send.mockReset();
  sendSingle.mockReset();
});

describe("POST /api/contact", () => {
  it("accepts both provider messages with validated reply addresses", async () => {
    const response = await POST(request());
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ ok: true, reference: expect.stringMatching(/^[A-F0-9]{16}$/) });
    expect(send).toHaveBeenCalledWith([
      expect.objectContaining({ to: "owner@example.com", replyTo: enquiry.email }),
      expect.objectContaining({ to: enquiry.email, replyTo: "owner@example.com" }),
    ], expect.objectContaining({ idempotencyKey: expect.any(String) }));
  });

  it("does not resend an already accepted submission", async () => {
    const first = await POST(request());
    const second = await POST(request({ ...enquiry, token: "new-token" }));
    expect(await second.json()).toEqual(await first.json());
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("reuses the provider idempotency key and email payload after a provider failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockResolvedValueOnce({ data: null, error: { message: "provider failure" } });
    expect((await POST(request())).status).toBe(503);
    expect((await POST(request({ ...enquiry, token: "retry-token" }))).status).toBe(202);
    expect(send.mock.calls[1]).toEqual(send.mock.calls[0]);
  });

  it("enforces a durable per-address counter before provider calls", async () => {
    for (let n = 0; n < 4; n++) expect((await POST(request())).status).toBe(202);
    const response = await POST(request());
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("600");
  });

  it("rejects an invalid Turnstile challenge", async () => {
    challengeAllowed = false;
    expect((await POST(request())).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("preserves a same-origin local request when Next normalizes the request URL hostname", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("RESEND_API_KEY", "");
    const response = await POST(request(enquiry, {
      Origin: "http://127.0.0.1:3000",
      Host: "127.0.0.1:3000",
    }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ ok: false, message: "Please use the professional email address on the contact page." });
  });

  it("rejects cross-origin requests", async () => {
    expect((await POST(request(enquiry, { Origin: "https://another.example" }))).status).toBe(403);
  });

  it("rejects unsupported content types", async () => {
    expect((await POST(request(enquiry, { "Content-Type": "text/plain" }))).status).toBe(415);
  });

  it("returns field errors for invalid input", async () => {
    const response = await POST(request({ ...enquiry, consent: false }));
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ fields: { consent: ["Consent is required."] } });
  });

  it("limits request body size", async () => {
    expect((await POST(request({ ...enquiry, description: "x".repeat(33_000) }))).status).toBe(413);
  });

  it("reports missing provider credentials", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await POST(request())).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });
});

function resumeRequest(resume: string, token = "resume-test-token") {
  return new Request(origin + "/api/resume/send", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ name: enquiry.name, email: enquiry.email, resume, consent: true, token }),
  });
}

describe("resume delivery", () => {
  it.each([
    ["ai-ml", ["niranjan-kumar-ai-ml-resume.pdf"]],
    ["full-stack", ["niranjan-kumar-full-stack-resume.pdf"]],
    ["both", ["niranjan-kumar-ai-ml-resume.pdf", "niranjan-kumar-full-stack-resume.pdf"]],
  ])("notifies the owner and sends only the %s selection", async (selection, filenames) => {
    challengeAction = "resume";
    expect((await SEND_RESUME(resumeRequest(selection))).status).toBe(202);
    const [owner] = sendSingle.mock.calls[0];
    const [visitor] = sendSingle.mock.calls[1];
    expect(owner).toMatchObject({ to: "owner@example.com", replyTo: enquiry.email });
    expect(owner).not.toHaveProperty("attachments");
    expect(visitor.to).toBe(enquiry.email);
    expect(visitor.attachments.map((file: { filename: string }) => file.filename)).toEqual(filenames);
    for (const attachment of visitor.attachments) {
      expect(attachment.content.subarray(0, 5).toString()).toBe("%PDF-");
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("includes the selected attachment with a recruiter enquiry and accepts no project fields", async () => {
    const input = { ...enquiry, purpose: "full-time", service: "", currency: "", budget: "", resume: "full-stack" };
    expect((await POST(request(input))).status).toBe(202);
    expect(sendSingle.mock.calls[1][0].attachments[0].filename).toBe("niranjan-kumar-full-stack-resume.pdf");
  });

  it("rejects arbitrary file selections before calling the provider", async () => {
    expect((await SEND_RESUME(resumeRequest("../../.env"))).status).toBe(422);
    expect(sendSingle).not.toHaveBeenCalled();
  });

  it("rejects a contact challenge on the resume endpoint", async () => {
    expect((await SEND_RESUME(resumeRequest("both"))).status).toBe(403);
    expect(sendSingle).not.toHaveBeenCalled();
  });

  it("reports a missing PDF before sending either message", async () => {
    challengeAction = "resume";
    vi.spyOn(resumeFiles, "resumeAttachments").mockResolvedValueOnce(null);
    expect((await SEND_RESUME(resumeRequest("both"))).status).toBe(409);
    expect(sendSingle).not.toHaveBeenCalled();
  });

  it("deduplicates accepted resume requests", async () => {
    challengeAction = "resume";
    const first = await SEND_RESUME(resumeRequest("both"));
    const second = await SEND_RESUME(resumeRequest("both", "fresh-token"));
    expect(await second.json()).toEqual(await first.json());
    expect(sendSingle).toHaveBeenCalledTimes(2);
  });

  it("reuses per-message idempotency keys when the visitor email must be retried", async () => {
    challengeAction = "resume";
    vi.spyOn(console, "error").mockImplementation(() => {});
    sendSingle.mockResolvedValueOnce({ data: { id: "owner" }, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: "provider failure" } });
    expect((await SEND_RESUME(resumeRequest("both"))).status).toBe(503);
    expect((await SEND_RESUME(resumeRequest("both", "fresh-token"))).status).toBe(202);
    expect(sendSingle.mock.calls[2]).toEqual(sendSingle.mock.calls[0]);
    expect(sendSingle.mock.calls[3]).toEqual(sendSingle.mock.calls[1]);
  });
});
