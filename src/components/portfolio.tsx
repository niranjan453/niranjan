import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, Github, Linkedin, Mail, Phone, Download } from "lucide-react";
import { siMongodb, siNextdotjs, siNodedotjs, siPostgresql, siPython, siReact, siRedis, siTypescript, siMysql, siFlutter, siDocker } from "simple-icons";
import { personal, navigation, experience, education } from "@/data/personal";
import { services } from "@/data/services";
import { skills } from "@/data/skills";
import { projects, type Project } from "@/data/projects";
import { ActionLink } from "./client";

export function Brand() {
  return <Link className="brand" href="/" aria-label={personal.brand + " " + personal.name + " home"}>NK<span>.</span></Link>;
}

export function PageIntro({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return <header className="page-intro wrap">
    <p className="eyebrow">{label}</p><h1>{title}</h1><div className="lede">{children}</div>
  </header>;
}

export function SectionHead({ label, title, children }: { label?: string; title: string; children?: ReactNode }) {
  return <header className="section-head"><div>{label && <p className="eyebrow">{label}</p>}<h2>{title}</h2></div>{children}</header>;
}

export function StartLink({ href = "/contact?purpose=freelance", label = "Start a Project", secondary = false }: { href?: string; label?: string; secondary?: boolean }) {
  return <ActionLink href={href} event="Project enquiry CTA" className={secondary ? "button secondary" : "button primary"}>{label}<ArrowUpRight size={17} aria-hidden="true" /></ActionLink>;
}

export function Resume() {
  return <Link href="/resume" className="button secondary"><Download size={16} aria-hidden="true" /> Professional resumes</Link>;
}

export function SocialLinks({ showAddress = false }: { showAddress?: boolean }) {
  return <div className="socials">
    <ActionLink href={personal.github} event="GitHub link"><Github size={18} aria-hidden="true" />GitHub</ActionLink>
    <ActionLink href={personal.linkedin} event="LinkedIn link"><Linkedin size={18} aria-hidden="true" />LinkedIn</ActionLink>
    <a href={"mailto:" + personal.email}><Mail size={18} aria-hidden="true" />{showAddress ? personal.email : "Email"}</a>
    {showAddress && <a href={"tel:" + personal.phone}><Phone size={18} aria-hidden="true" />{personal.phone}</a>}
  </div>;
}

export function Footer() {
  return <footer className="footer"><div className="wrap footer-grid">
    <div><Brand /><p><strong>{personal.name}</strong><br />{personal.title}<br />{personal.location}</p><SocialLinks showAddress /></div>
    <nav aria-label="Footer navigation">{navigation.slice(1).map(({ label, href }) => <Link key={href} href={href}>{label}</Link>)}</nav>
    <div className="footer-legal"><Link href="/privacy">Privacy Policy</Link><span>© {new Date().getFullYear()} {personal.name}</span></div>
  </div></footer>;
}

export function ProjectImage({ project, priority = false }: { project: Project; priority?: boolean }) {
  return <Image src={"/images/projects/" + project.cover} alt={project.alt} fill preload={priority}
    sizes={priority ? "(max-width: 1488px) 95vw, 1440px" : "(max-width: 680px) 95vw, (max-width: 1100px) 48vw, 650px"} />;
}

export function Tags({ items }: { items: readonly string[] }) {
  return <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export function ProjectGrid({ entries = projects }: { entries?: readonly Project[] }) {
  return <div className={entries.length === projects.length ? "project-index" : "project-index related"}>{entries.map((project) => <article className={project.cover ? "project-entry" : "project-entry text-only"} key={project.slug}>
    {project.cover && <figure><div className={"project-image " + project.slug}><ProjectImage project={project} /></div>
      <figcaption>Illustrative cover</figcaption></figure>}
    <div className="project-copy">
      <p className="project-meta"><span className="project-number">{String(projects.indexOf(project) + 1).padStart(2, "0")}</span><span>{project.category}</span></p>
      <h3>{project.name}</h3>
      <p className="project-title">{project.title}</p>
      <p>{project.summary}</p>
      <p className="project-status">{project.achievement || project.status}</p>
      <Tags items={project.stack.slice(0, 3)} />
      <Link className="text-link" href={"/projects/" + project.slug} aria-label={"View case study for " + project.name}>View case study <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  </article>)}</div>;
}

export function ContactCTA() {
  return <section className="contact-band"><div className="wrap contact-band-inner">
    <div><h2>Have a project in mind?</h2>
      <p>{personal.availability}</p><SocialLinks showAddress /></div><StartLink label="Let’s Work Together" />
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

export function ServiceGrid({ compact = false }: { compact?: boolean }) {
  return <ol className={compact ? "service-list compact" : "service-list"}>{services.map(([key, title, problem, capabilities, deliverables], index) =>
    <li id={key} key={key}>
      <span className="service-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      {compact ? <Link href={"/services#" + key}>{title}<ArrowUpRight aria-hidden="true" size={16} /></Link>
        : <div className="service-entry"><h2>{title}</h2><div><p>{problem}</p>
          <details><summary>Capabilities and deliverables</summary>
            <dl><dt>Capabilities</dt><dd>{capabilities}</dd><dt>Typical deliverables</dt><dd>{deliverables}</dd></dl>
          </details>
          <StartLink href={"/contact?service=" + key} label="Enquire about this service" secondary />
        </div></div>}
    </li>)}</ol>;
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

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
