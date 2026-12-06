export const enquiry = {
  name: "Ada Example",
  email: "ada@example.com",
  purpose: "freelance",
  subject: "Project catalogue API",
  service: "backend",
  currency: "USD" as const,
  budget: "US$500–US$1,000",
  description: "We need an API for our product catalogue.",
  consent: true,
  token: "verification-test-token",
};

export const testEnvironment = {
  RESEND_API_KEY: "resend-mocked",
  CONTACT_RECIPIENT_EMAIL: "owner@example.com",
  CONTACT_SENDER_EMAIL: "sender@example.com",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "turnstile-site-mocked",
  TURNSTILE_SECRET_KEY: "turnstile-secret-mocked",
  CONTACT_REDIS_REST_URL: "https://redis.example.com",
  CONTACT_REDIS_REST_TOKEN: "redis-mocked",
  CONTACT_HASH_SECRET: "test-only-hmac-secret-at-least-32-characters",
};
