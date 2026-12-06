import Link from "next/link";
import { PageIntro } from "@/components/portfolio";
import { personal } from "@/data/personal";
import { analyticsEnabled, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Privacy Policy", "How this portfolio handles project enquiries, email, spam prevention and optional website analytics.", "/privacy");

export default function PrivacyPage() {
  return <><PageIntro label="Privacy" title="Privacy policy."><p>This policy describes how {personal.name} handles information submitted through this portfolio.</p></PageIntro>
    <div className="wrap section after-intro reading">
      <section><h2>Project enquiries</h2><p>The form collects your name, email, required service and project description, plus any company, country, budget, currency or timeline details you choose to provide. This information is used to respond to the enquiry and discuss the project.</p></section>
      <section><h2>Service providers</h2><p>The website host processes web requests. Cloudflare Turnstile processes verification signals for spam prevention, Resend processes enquiry and acknowledgement emails, and the rate-limiting service stores short-lived counters derived from request signals.</p></section>
      <section><h2>Storage and analytics</h2><p>The theme selection is stored in your browser. Enquiries are retained in email as needed for correspondence, project records and applicable obligations. Rate-limit counters expire automatically.</p><p>{analyticsEnabled ? "Vercel Web Analytics records page views and selected interaction names. Enquiry field values are excluded from analytics events." : "Website analytics are currently disabled."}</p></section>
      <section><h2>Privacy requests</h2><p>You may request access, correction or deletion where applicable. Use {personal.email ? <a href={"mailto:" + personal.email}>the professional email address</a> : <Link href="/contact">the contact page</Link>} to make a request.</p></section>
    </div></>;
}
