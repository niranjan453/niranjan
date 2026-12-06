import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Reveal } from "@/components/client";
import { ContactCTA, Education, ExperienceTimeline, Highlights, ProjectGrid, Resume, SectionHead, ServiceGrid, Skills, SocialLinks, StartLink } from "@/components/portfolio";
import { experience, personal } from "@/data/personal";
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
  ["What types of projects do you develop?", "Web applications, APIs, AI-enabled tools, mobile applications and business systems. The services page describes typical deliverables."],
  ["Which technologies do you work with?", "The technical expertise section describes project exposure and supporting knowledge, including Node.js, Python, React and relational and NoSQL databases."],
  ["Do you work with international clients?", "International enquiries are welcome. We can discuss time zones, communication and the applicable currency during discovery."],
  ["How are project costs determined?", "Projects are quoted individually based on scope, complexity, timelines and support needs."],
  ["How long does development take?", "Timing depends on the scope, integrations and review needs. We can agree on milestones once the requirements are clear."],
  ["Do you offer post-launch support?", "Maintenance and support can be scoped as part of the project or agreed separately."],
  ["Can you improve an existing application?", "Yes. Share the workflows or pain points you want to address so we can define a focused review and improvement scope."],
  ["Who owns the final source code?", "Source code ownership, delivery and third-party licenses are agreed in writing before work starts."],
  ["Do you provide cloud deployment?", "Deployment and handoff can be scoped alongside application development or as a separate engagement."],
];

export default function Home() {
  return <>
    <section className="wrap hero">
      <div className="hero-copy">
        <p className="eyebrow"><span className="pulse" />Software engineering · AI · Cloud</p>
        <p className="hero-name">Hi, I’m {personal.name}.</p>
        <h1>Engineering intelligent, <span>scalable digital solutions.</span></h1>
        <p className="lede">{personal.title} building modern web applications, AI systems, mobile platforms and cloud infrastructure.</p>
        <p className="current"><strong>{experience[0].role}</strong> at {experience[0].organization}</p>
        <div className="actions"><StartLink /><Link className="button secondary" href="/projects">Explore My Work <ArrowUpRight aria-hidden="true" size={16} /></Link><Resume /></div>
        <SocialLinks />
      </div>
      <figure className="hero-art"><div className="hero-frame"><Image src="/images/branding/hero-visual.webp" fill loading="eager" fetchPriority="high" alt="Laptop displaying the NK. brand on a desk at dusk" sizes="(max-width: 850px) 94vw, 640px" /></div>
        <figcaption><MapPin size={14} aria-hidden="true" />{personal.location}</figcaption>
      </figure>
    </section>
    <div className="wrap"><Highlights /></div>
    <section className="wrap section" id="work"><Reveal><SectionHead label="Selected work" title="Built for the real world.">
      <Link href="/projects" className="text-link">All projects <ArrowUpRight aria-hidden="true" size={17} /></Link></SectionHead></Reveal><ProjectGrid /></section>
    <section className="section section-tint"><div className="wrap split"><SectionHead label="Technical expertise" title="Technology without boundaries." /><Skills /></div></section>
    <section className="wrap section split"><div><SectionHead label="Experience & education" title="Professional journey." /><Education /></div><ExperienceTimeline /></section>
    <section className="section section-tint"><div className="wrap"><SectionHead label="Freelance services" title="What I can build for you." />
      <ServiceGrid compact /></div></section>
    <section className="wrap section"><SectionHead label="Development process" title="From idea to production." />
      <ol className="steps">{processSteps.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}</ol></section>
    <section className="section section-tint"><div className="wrap split"><SectionHead label="Project planning" title="Frequently asked questions." />
      <div className="skills faq">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </div></section>
    <ContactCTA />
  </>;
}
