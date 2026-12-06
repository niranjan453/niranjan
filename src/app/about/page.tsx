import { ContactCTA, Education, ExperienceTimeline, PageIntro, Resume, SectionHead, Skills, SocialLinks } from "@/components/portfolio";
import { experience, personal } from "@/data/personal";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("About", "Meet Niranjan Kumar, a full stack software developer in Jaipur, and explore his technical focus and education at NIMS University.", "/about");

export default function AboutPage() {
  return <><PageIntro label="About me" title={"I’m " + personal.name + "."}>
    <p>I’m a {personal.title} in {personal.location}. My work spans web applications, backend engineering, mobile platforms and applied AI.</p>
    <p>I’m a {experience[0].role} at {experience[0].organization} and previously worked as a {experience[1].role} at {experience[1].organization}.</p>
    <div className="actions"><Resume /><SocialLinks /></div>
  </PageIntro><section className="wrap section after-intro split"><div><SectionHead label="Background" title="Experience & education." /><Education /></div><ExperienceTimeline /></section>
  <section className="section section-tint"><div className="wrap split"><SectionHead label="Engineering" title="Areas of technical focus." /><Skills /></div></section><ContactCTA /></>;
}
