import { describe, expect, it } from "vitest";
import { getProject, projects } from "@/data/projects";
import { services } from "@/data/services";
import { contactFields, contactSubmission } from "@/lib/contact-schema";
import { renderEmails } from "@/lib/email";
import { pageMetadata } from "@/lib/site";
import { enquiry } from "../fixture";

describe("project data", () => {
  it("contains exactly six unique approved case studies", () => {
    expect(projects.map(({ slug }) => slug)).toEqual(["infurnus", "udrah", "spring-bridge-ai", "appti-core", "air-route", "resume-analyzer"]);
    expect(getProject("documind-ai")?.status).toBe("Future project idea");
    expect(getProject("missing")).toBeUndefined();
  });

  it("contains twelve distinct services", () => {
    expect(new Set(services.map(([key]) => key)).size).toBe(12);
  });

  it("generates canonical and share metadata for case studies", () => {
    const path = "/projects/air-route";
    const meta = pageMetadata("Air Route", "Air quality aware routing", path);
    expect(meta.alternates?.canonical).toBe(path);
    expect(meta.openGraph?.url).toBe(path);
  });
});

describe("enquiry validation", () => {
  it("accepts and trims a valid enquiry", () => {
    expect(contactSubmission.parse({ ...enquiry, name: "  Ada Example  " }).name).toBe("Ada Example");
  });

  it.each([
    { name: "Ada\r\nBcc: dangerous@example.com" },
    { email: "invalid address" },
    { service: "unlisted" },
    { service: "" },
    { phone: "invalid number" },
    { subject: "oops\r\nBcc: injected" },
    { subject: "" },
    { purpose: "" },
    { resume: "../../secret" },
    { currency: "GBP" },
    { timeline: "Yesterday" },
    { description: "Short" },
    { description: "This is long enough but has a \0 control character." },
    { consent: false },
    { website: "https://spam.example" },
    { token: "" },
    { unexpected: "unknown field" },
  ])("rejects invalid fields %j", (override) => {
    expect(contactSubmission.safeParse({ ...enquiry, ...override }).success).toBe(false);
  });

  it("accepts a multiline description and enforces privacy consent in the client schema", () => {
    expect(contactFields.safeParse({ ...enquiry, description: enquiry.description + "\nMore details here." }).success).toBe(true);
    expect(contactFields.safeParse({ ...enquiry, consent: false }).success).toBe(false);
  });

  it("escapes untrusted HTML in both email templates", () => {
    const emails = renderEmails({ ...enquiry, name: "<em>&Ada</em>" }, "REFERENCE", "2026-12-06T00:00:00.000Z");
    for (const email of Object.values(emails)) {
      expect(email.html).toContain("&lt;em&gt;&amp;Ada&lt;/em&gt;");
      expect(email.html).not.toContain("<em>");
      expect(email.text).toContain("REFERENCE");
    }
  });
});
