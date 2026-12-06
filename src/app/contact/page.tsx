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
  return <><PageIntro label="Contact" title="Tell me about your project."><p>A short description is enough to start a conversation.</p></PageIntro>
    <section className="wrap section after-intro contact-layout" aria-label="Project contact">
      <aside className="contact-aside"><h2>What would you like to build?</h2><p>Tell me who will use it, what they need to do and any deadlines you have in mind. We can agree on scope before I prepare a quote.</p><SocialLinks /></aside>
      <ContactForm service={selected} siteKey={siteKey} />
    </section>
  </>;
}
