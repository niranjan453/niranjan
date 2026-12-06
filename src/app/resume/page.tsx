import { ContactForm } from "@/components/contact-form";
import { PageIntro } from "@/components/portfolio";
import { ResumeList } from "@/components/resume-section";
import { resumeOptions } from "@/data/resumes";
import { getContactConfig } from "@/lib/contact-backend";
import { availableResumes } from "@/lib/resumes";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Professional Resumes", "View, download or request Niranjan Kumar’s AI and Machine Learning or Full Stack Software Developer resume.", "/resume");

export default async function ResumePage({ searchParams }: { searchParams: Promise<{ send?: string | string[] }> }) {
  const { send } = await searchParams;
  const available = await availableResumes();
  const choices = resumeOptions.filter(([id]) => id === "both" ? available.length === 2 : available.some((resume) => resume.id === id));
  const initialResume = choices.find(([id]) => id === send)?.[0] || "";
  const siteKey = getContactConfig().success && choices.length > 0 ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "" : "";
  return <>
    <PageIntro label="For recruiters and collaborators" title="Professional resumes."><p>Choose the profile that fits the role you’re hiring for.</p></PageIntro>
    <section className="wrap section after-intro" aria-label="Resume options"><ResumeList /></section>
    <section id="send-resume" className="wrap section after-intro contact-layout" aria-label="Email delivery">
      <aside className="contact-aside"><h2>Keep a copy.</h2><p>Choose one profile or both to receive the PDFs by email.</p></aside>
      <ContactForm key={initialResume} siteKey={siteKey} initialResume={initialResume} resumeChoices={choices} mode="resume" />
    </section>
  </>;
}
