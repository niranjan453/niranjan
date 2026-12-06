import { ContactCTA, Education, ExperienceTimeline, PageIntro, Resume } from "@/components/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Experience", "Software development internships at INFURNUS Logistics and UdRah Industries, plus computer science and engineering education at NIMS University.", "/experience");

export default function ExperiencePage() {
  return <><PageIntro label="Professional experience" title="Professional journey."><p>Software engineering internships across mobility, logistics and e-commerce, alongside computer science and engineering studies.</p><Resume /></PageIntro>
    <section className="wrap section after-intro split" aria-label="Experience and education"><Education /><ExperienceTimeline /></section><ContactCTA /></>;
}
