# NK. Portfolio

Niranjan Kumar’s Next.js portfolio and freelancing website. The product specification and brand guidelines are in [prd.md](prd.md) and [mind.md](mind.md).

## Local development

Use Node.js 22 and pnpm 11. Install from the lockfile with `pnpm install --frozen-lockfile`, then run `pnpm dev` and open [localhost:3000](http://localhost:3000). The site can be browsed with an empty environment. The contact page displays its unavailable state until the enquiry services are configured.

| Task | Command |
| --- | --- |
| Type checking | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Unit and integration tests | `pnpm test` |
| Dependency audit | `pnpm audit --audit-level moderate` |
| Production output | `pnpm build` |
| Local production server | `pnpm start` |
| Browser tests | `pnpm test:e2e` after installing Playwright browsers and building with the test site key |

For browser tests use `pnpm exec playwright install` and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY=turnstile-site-mocked` **only for the test build**. The test runner starts the app on port 3100, supplies isolated dummy server settings and intercepts the challenge and enquiry responses in the browser. Vitest independently exercises the real route handler with provider doubles. The GitHub Actions workflow implements this sequence.

## Content and publishing

- Owner-supplied artwork is in `public/images`. The ten WebP files were supplied in the NK-Photos folder. Case studies label their covers as illustrative.
- The two approved PDFs are stored in `public/resumes` and are available at `/resume`. The email form posts to `/api/resume/send`. Digital file viewing and download require no form.
- Keep approved public email, phone and social profiles in `src/data/personal.ts`.
- Update the case studies with verified public project links, implementation details, outcomes and contribution scope when the source records are available. Keep commercial source and internal operational details private.

## Vercel setup

1. Import the approved GitHub repository into an existing Vercel Pro or Enterprise team. Select the Next.js preset and Node.js 22. Connect the agreed production branch and HTTPS domain. Vercel Hobby is restricted to non-commercial personal use. [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines)
2. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin before building. Use the corresponding origin in a configured preview environment. Without a site URL the app disallows indexing.
3. Verify a sender domain in Resend. Set `CONTACT_SENDER_EMAIL`, `CONTACT_RECIPIENT_EMAIL`, and a send-scoped `RESEND_API_KEY` in Vercel. Set up a managed Cloudflare Turnstile widget for the public hostname and add both Turnstile keys.
4. Configure an HTTPS Redis REST endpoint compatible with Upstash commands. Add `CONTACT_REDIS_REST_URL`, `CONTACT_REDIS_REST_TOKEN` and a randomly generated `CONTACT_HASH_SECRET` of at least 32 characters. Keep server values in encrypted environment settings. The store holds expiring counters and reservation state keyed by an HMAC. The contact API checks the production origin, validates the challenge and submits idempotent owner and visitor messages. Requests with PDFs use two separate sends because Resend batches do not support attachments.
5. If enabled in Vercel, set `NEXT_PUBLIC_ENABLE_ANALYTICS=true` at build time. The code sends pageviews and interaction names for enquiries, resume downloads and profile links.
6. Deploy, confirm HTTPS, open each public route, and verify canonical metadata, sitemap and robots. Submit a real enquiry with an inbox controlled for the test. Confirm the notification and acknowledgement arrive, then verify reply-to behaviour and provider logs. API success means Resend accepted both messages.
