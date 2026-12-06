import { PageIntro } from "@/components/portfolio";
import { personal } from "@/data/personal";
import { analyticsEnabled, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Privacy Policy", "How this portfolio handles project enquiries, email, spam prevention and optional website analytics.", "/privacy");

export default function PrivacyPage() {
  return <><PageIntro label="Privacy" title="Privacy policy."><p>This policy describes how {personal.name} handles information submitted through this portfolio.</p></PageIntro>
    <div className="wrap section after-intro reading">
      <section><h2>Enquiries and resume requests</h2>
        <p>The contact form collects your name, email, purpose, subject and message. You can also provide a phone number, organization, country, project preferences or the resume you would like attached to your reply.</p>
        <p>The resume email form collects your name, email address and selected PDF or PDFs. Selecting a resume and submitting the consent checkbox authorizes the requested email. Viewing and downloading a PDF requires no form or email address.</p>
      </section>
      <section><h2>Service providers</h2><p>The website host processes web requests. Cloudflare Turnstile processes verification signals for spam prevention, Resend processes transactional enquiries, acknowledgements, resume attachments and owner notifications. The rate-limiting service stores short-lived keyed hashes, counters and submission state.</p></section>
      <section><h2>Storage and analytics</h2><p>The theme selection is stored in your browser. Rate-limit counters expire after ten minutes and duplicate-submission records after 23 hours. Enquiries and resume requests are kept in email for as long as needed for correspondence and applicable obligations.</p><p>{analyticsEnabled ? "Vercel Web Analytics records page views and selected interaction names. Enquiry field values are excluded from analytics events." : "Website analytics are currently disabled."}</p></section>
      <section><h2>Privacy requests</h2><p>You may request access, correction or deletion where applicable. Email <a href={"mailto:" + personal.email}>{personal.email}</a> or call <a href={"tel:" + personal.phone}>{personal.phone}</a>.</p></section>
    </div></>;
}
