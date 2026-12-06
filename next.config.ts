import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com" + (dev ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://vitals.vercel-insights.com" + (dev ? " ws: wss:" : ""),
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
  outputFileTracingIncludes: {
    "/api/contact": ["./public/resumes/*.pdf"],
    "/api/resume/send": ["./public/resumes/*.pdf"],
    "/contact": ["./public/resumes/*.pdf"],
    "/resume": ["./public/resumes/*.pdf"],
  },
  async redirects() {
    return [
      { source: "/projects/signbridge-ai", destination: "/projects/spring-bridge-ai", permanent: true },
      { source: "/projects/apticore", destination: "/projects/appti-core", permanent: true },
      { source: "/projects/airroute", destination: "/projects/air-route", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ...(!dev ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
    ] }];
  },
};

export default config;
