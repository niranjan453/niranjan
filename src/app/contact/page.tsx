import { ContactForm } from "@/components/contact-form";
import { PageIntro, SocialLinks } from "@/components/portfolio";
import { getContactConfig } from "@/lib/contact-backend";
import { services } from "@/data/services";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Contact", "Send Niranjan Kumar a project enquiry for freelance software development, AI integration or engineering support.", "/contact");

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams;
  const selected = services.find(([key]) => key === service)?.[0] || "";
  const siteKey = getContactConfig().success ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "" : "";
  return <><PageIntro label="Contact" title="Tell me about your project."><p>Share the problem, your priorities and the scope you have in mind.</p></PageIntro>
    <section className="wrap section after-intro contact-layout" aria-label="Project contact">
      <aside className="contact-aside"><p className="eyebrow">Working together</p><h2>Start with the outcome.</h2><p>Tell me who will use the software, what it needs to do and which timelines matter. Project quotes are based on the agreed scope.</p><SocialLinks /></aside>
      <ContactForm service={selected} siteKey={siteKey} />
    </section>
  </>;
}
