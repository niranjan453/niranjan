import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";
import { enquiry, testEnvironment } from "../fixture";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class { batch = { send }; },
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

beforeEach(() => {
  counters = new Map();
  reservations = new Map();
  challengeAllowed = true;
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
  for (const [name, value] of Object.entries(testEnvironment)) vi.stubEnv(name, value);
  vi.stubGlobal("fetch", vi.fn(async (input: string, init: RequestInit) => {
    if (input.includes("turnstile")) {
      return Response.json({ success: challengeAllowed, hostname: "localhost", action: "contact" });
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
  send.mockResolvedValue({ data: { data: [{ id: "owner-message" }, { id: "client-message" }] }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  send.mockReset();
});

describe("POST /api/contact", () => {
  it("accepts both provider messages with validated reply addresses", async () => {
    const response = await POST(request());
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ ok: true, reference: expect.stringMatching(/^[A-F0-9]{12}$/) });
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
    expect(await response.json()).toMatchObject({ ok: false, message: "Online enquiries are temporarily unavailable." });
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
    expect(await response.json()).toMatchObject({ fields: { consent: ["Consent is required to submit an enquiry."] } });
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
