import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Code2, Database, GraduationCap, Layers3, Cloud, ScanLine, Smartphone, Sparkles, ShoppingBag, Wrench, Blocks, BrainCircuit, Server, Github, Linkedin, Mail, Download } from "lucide-react";
import { siMongodb, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siRedis, siTypescript, siMysql, siFlutter, siDocker } from "simple-icons";
import { personal, navigation, experience, education } from "@/data/personal";
import { services } from "@/data/services";
import { skills } from "@/data/skills";
import { projects, type Project } from "@/data/projects";
import { ActionLink } from "./client";

const resumeExists = existsSync(join(process.cwd(), "public", "resume.pdf"));

export function Brand() {
  return <Link className="brand" href="/" aria-label={personal.brand + " " + personal.name + " home"}>NK<span>.</span></Link>;
}

export function PageIntro({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return <header className="page-intro wrap">
    <p className="eyebrow">{label}</p><h1>{title}</h1><div className="lede">{children}</div>
  </header>;
}

export function SectionHead({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <header className="section-head"><div><p className="eyebrow">{label}</p><h2>{title}</h2></div>{children}</header>;
}

export function StartLink({ href = "/contact", label = "Start a Project" }: { href?: string; label?: string }) {
  return <ActionLink href={href} event="Project enquiry CTA" className="button primary">{label}<ArrowUpRight size={17} aria-hidden="true" /></ActionLink>;
}

export function Resume() {
  return resumeExists ? <ActionLink href="/resume.pdf" event="Resume download" className="button secondary" download>
    <Download size={16} aria-hidden="true" /> Download Resume
  </ActionLink> : null;
}

export function SocialLinks() {
  return <div className="socials">
    {personal.github && <ActionLink href={personal.github} event="GitHub link"><Github size={18} aria-hidden="true" />GitHub</ActionLink>}
    {personal.linkedin && <ActionLink href={personal.linkedin} event="LinkedIn link"><Linkedin size={18} aria-hidden="true" />LinkedIn</ActionLink>}
    {personal.email && <a href={"mailto:" + personal.email}><Mail size={18} aria-hidden="true" />Email</a>}
  </div>;
}

export function Footer() {
  return <footer className="footer"><div className="wrap footer-grid">
    <div><Link className="footer-mark" href="/" aria-label={personal.brand + " " + personal.name + " home"}><Image src="/images/branding/logo.webp" alt="" width={46} height={54} /></Link><p><strong>{personal.name}</strong><br />{personal.title}<br />{personal.location}</p><SocialLinks /></div>
    <nav aria-label="Footer navigation">{navigation.slice(1).map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <div className="footer-legal"><Link href="/privacy">Privacy Policy</Link><span>© {new Date().getFullYear()} {personal.name}</span></div>
  </div></footer>;
}

export function ProjectImage({ project, priority = false }: { project: Project; priority?: boolean }) {
  return <Image src={"/images/projects/" + project.slug + ".webp"} alt={project.alt} fill preload={priority}
    sizes={priority ? "(max-width: 1488px) 95vw, 1440px" : "(max-width: 680px) 95vw, (max-width: 1100px) 48vw, 650px"} />;
}

export function Tags({ items }: { items: readonly string[] }) {
  return <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectGrid({ entries = projects }: { entries?: readonly Project[] }) {
  return <div className="project-grid">{entries.map((project) => <article className="project-card" key={project.slug}>
    <Link className="project-image" href={"/projects/" + project.slug} aria-label={"View " + project.name + " case study"}>
      <ProjectImage project={project} />
    </Link>
    <div className="project-copy">
      <div className="project-meta"><span>{project.category}</span><span>{project.status}</span></div>
      <h3><Link href={"/projects/" + project.slug}>{project.name}<ArrowUpRight aria-hidden="true" size={24} /></Link></h3>
      <p>{project.summary}</p><Tags items={project.stack.slice(0, 4)} />
    </div>
  </article>)}</div>;
}

export function ContactCTA() {
  return <section className="wrap section"><div className="contact-band">
    <div><p className="eyebrow">Project enquiries</p><h2>Let’s build something exceptional.</h2>
      <p>Share what you’re working toward and where you need engineering support.</p></div><StartLink />
  </div></section>;
}

export function ExperienceTimeline() {
  return <ol className="timeline">{experience.map((entry) => <li key={entry.organization}>
    <p className="eyebrow">{entry.status}</p><h3>{entry.organization}</h3><strong>{entry.role}</strong>
    <p>{entry.summary}</p><ul className="plain-list">{entry.areas.map((area) => <li key={area}>{area}</li>)}</ul>
    <Link className="text-link" href={"/projects/" + entry.project}>View case study <ArrowUpRight size={16} aria-hidden="true" /></Link>
  </li>)}</ol>;
}

export function Education() {
  return <article className="education"><GraduationCap size={28} aria-hidden="true" /><div>
    <p className="eyebrow">Education · {education.batch}</p><h3>{education.university}</h3>
    <p>{education.degree}</p><p>{personal.location} · Expected graduation {education.graduation}</p>
  </div></article>;
}

const serviceIcons = [Code2, Layers3, Server, BrainCircuit, Sparkles, ScanLine, Smartphone, Database, Cloud, ShoppingBag, Blocks, Wrench];
export function ServiceGrid({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? "service-grid compact" : "service-grid"}>{services.map(([key, title, problem, capabilities, deliverables], index) => {
    const Icon = serviceIcons[index];
    return <article id={key} key={key}><Icon aria-hidden="true" size={23} /><h3>{title}</h3><p>{problem}</p>
      {compact ? <Link className="text-link" href={"/services#" + key}>Service details</Link> : <>
        <dl><dt>Capabilities</dt><dd>{capabilities}</dd><dt>Typical deliverables</dt><dd>{deliverables}</dd></dl>
        <StartLink href={"/contact?service=" + key} label="Enquire about this service" />
      </>}
    </article>;
  })}</div>;
}

const icons = [siMongodb, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siRedis, siTypescript, siMysql, siFlutter, siDocker];
export function Skills() {
  return <div className="skills">{skills.map(([title, status, items]) => <details key={title}>
    <summary><span>{title}</span><small>{status}</small></summary>
    <ul className="tags">{items.map((item) => {
      const icon = icons.find((entry) => entry.title.toLowerCase() === item.toLowerCase());
      return <li key={item}>{icon && <svg viewBox="0 0 24 24" aria-hidden="true" width="15" height="15"><path fill="currentColor" d={icon.path} /></svg>}{item}</li>;
    })}</ul>
  </details>)}</div>;
}

export function Highlights() {
  return <div className="highlights">
    <div><Layers3 size={19} aria-hidden="true" /><strong>6 portfolio projects</strong><span>Commercial and independent work</span></div>
    <div><BriefcaseBusiness size={19} aria-hidden="true" /><strong>2 professional internships</strong><span>Currently at {experience[0].organization}</span></div>
    <div><GraduationCap size={21} aria-hidden="true" /><strong>{education.university}</strong><span>Expected graduation {education.graduation}</span></div>
  </div>;
}

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
