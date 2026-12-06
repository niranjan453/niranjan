import { ContactForm } from "@/components/contact-form";
import { PageIntro, Resume, SocialLinks } from "@/components/portfolio";
import { personal } from "@/data/personal";
import { resumeOptions } from "@/data/resumes";
import { services } from "@/data/services";
import { getContactConfig } from "@/lib/contact-backend";
import { purposes } from "@/lib/contact-schema";
import { availableResumes } from "@/lib/resumes";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Contact", "Contact Niranjan Kumar about freelance software projects, hiring and technical collaborations.", "/contact");

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string | string[]; purpose?: string | string[] }> }) {
  const { service, purpose } = await searchParams;
  const selected = services.find(([key]) => key === service)?.[0] || "";
  const initialPurpose = purposes.find(([key]) => key === purpose)?.[0] || (selected ? "freelance" : "");
  const available = await availableResumes();
  const choices = resumeOptions.filter(([id]) => id === "both" ? available.length === 2 : available.some((resume) => resume.id === id));
  const siteKey = getContactConfig().success ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "" : "";
  return <><PageIntro label="Contact" title="Let’s Build Something Together.">
    <p>Have a project in mind, a technical challenge, or a professional opportunity? Share your requirements, and let’s discuss how we can work together.</p>
  </PageIntro>
    <section className="wrap section after-intro contact-layout" aria-label="Professional contact">
      <aside className="contact-aside"><h2>Get in touch.</h2><p>{personal.availability}</p><SocialLinks showAddress /><div className="actions"><Resume /></div></aside>
      <ContactForm key={initialPurpose + ":" + selected} service={selected} initialPurpose={initialPurpose} siteKey={siteKey} resumeChoices={choices} />
    </section>
  </>;
}
