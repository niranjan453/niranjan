import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ContactCTA, Education, ExperienceTimeline, ProjectGrid, Resume, SectionHead, ServiceGrid, Skills, SocialLinks, StartLink } from "@/components/portfolio";
import { experience, personal } from "@/data/personal";
import { ResumeSection } from "@/components/resume-section";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(personal.title, "Niranjan Kumar builds web applications, backend services and AI-enabled products. Explore six portfolio projects and enquire about development services.", "/");

const processSteps = [
  ["Discovery", "Define the problem, audience and scope."],
  ["Architecture", "Plan the system, interfaces and delivery milestones."],
  ["Design & development", "Design workflows and build in focused increments."],
  ["Quality assurance", "Test key journeys, integrations and edge cases."],
  ["Deployment", "Prepare the release and validate the live application."],
  ["Support", "Agree on a handoff and any ongoing maintenance."],
];

const faq = [
  ["What types of projects do you develop?", "Web applications, APIs, AI-enabled tools, mobile applications and business systems."],
  ["Which technologies do you work with?", "My work and studies cover Node.js, Python, React and relational and NoSQL databases. See the technical expertise section for details."],
  ["Do you work with international clients?", "International enquiries are welcome. We can discuss time zones, communication and currency during discovery."],
  ["How are project costs determined?", "I quote each project based on scope, complexity, timelines and support needs."],
  ["How long does development take?", "Timing depends on scope, integrations and review needs. We agree on milestones once the requirements are clear."],
  ["Do you offer post-launch support?", "We can include support in the project scope or agree on it separately."],
  ["Can you improve an existing application?", "Yes. Share the parts of your application that need attention and we can agree on a scope."],
  ["Who owns the final source code?", "We agree on ownership, delivery and third-party licenses in writing before work starts."],
  ["Do you provide cloud deployment?", "Yes. Deployment and handoff can be part of a build or a separate engagement."],
];

export default function Home() {
  return <>
    <section className="wrap hero" aria-label="Introduction">
      <div className="hero-copy">
        <p className="hero-name">{personal.name} <span aria-hidden="true">/</span> {personal.location}</p>
        <h1>Building software<br className="desktop-break" /> that makes <br className="desktop-break" /><em>a difference.</em></h1>
        <div className="hero-detail">
          <p className="lede">{personal.title} working across web applications, backend engineering, and applied AI.</p>
          <p className="current">Currently at <strong>{experience[0].organization}</strong></p>
          <div className="actions"><Link className="button primary" href="#work">Explore Selected Work</Link><StartLink label="Let’s Work Together" secondary /><Resume /></div>
          <SocialLinks />
        </div>
      </div>
      <figure className="hero-art">
        <div className="hero-frame"><Image src="/images/branding/hero-visual.webp" fill loading="eager" fetchPriority="high" unoptimized alt="Laptop displaying the NK. brand on a desk at dusk" sizes="(max-width: 760px) 92vw, 40vw" /></div>
        <figcaption><span>NK.</span><span>Jaipur · India</span></figcaption>
      </figure>
    </section>
    <section className="wrap section work" id="work"><SectionHead title="Selected work.">
      <Link href="/projects" className="text-link">Project index <ArrowUpRight aria-hidden="true" size={16} /></Link>
    </SectionHead><ProjectGrid /></section>
    <section className="section section-tint"><div className="wrap split"><SectionHead title="Experience." /><ExperienceTimeline /><div className="education-row"><Education /></div></div></section>
    <section className="wrap section split"><SectionHead title="Technical expertise." /><Skills /></section>
    <section className="section section-tint"><div className="wrap split"><SectionHead title="Development services.">
      <Link href="/services" className="text-link">Explore services <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </SectionHead><ServiceGrid compact /></div></section>
    <section className="wrap section split"><SectionHead title="How I work." />
      <ol className="steps">{processSteps.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol></section>
    <section className="section section-tint"><div className="wrap split"><SectionHead title="Frequently asked questions." />
      <div className="skills faq">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </div></section>
    <ResumeSection />
    <ContactCTA />
  </>;
}
