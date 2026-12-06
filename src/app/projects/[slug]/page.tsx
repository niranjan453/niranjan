import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactCTA, ProjectGrid, SectionHead, StructuredData, Tags } from "@/components/portfolio";
import { archivedProject, getProject, projects } from "@/data/projects";
import { pageMetadata, siteBase } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return [...projects, archivedProject].map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) return {};
  const metadata = pageMetadata(project.name + " · " + project.title, project.summary, "/projects/" + project.slug);
  return project === archivedProject ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export default async function CaseStudy({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const isCommercial = project.category === "Commercial software";
  const url = new URL("/projects/" + project.slug, siteBase).href;
  const related = projects.filter((entry) => entry.slug !== project.slug).sort((a, b) =>
    Number(b.category === project.category) - Number(a.category === project.category)).slice(0, 2);

  return <>
    <article className="wrap case-study">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">{project.name}</span></nav>
      <header className="case-masthead"><div>
      <p className="eyebrow">{project.category}</p>
      <h1>{project.name}<span>{project.title}</span></h1><p className="lede">{project.summary}</p><p className="case-status">{project.achievement || project.status}</p></div>
      {project.cover && <figure className="case-hero"><div className="case-cover"><Image src={"/images/projects/" + project.cover} alt={project.alt} fill loading="eager" fetchPriority="high" sizes="(max-width: 760px) 92vw, 48vw" /></div>
        <figcaption>Illustrative project cover</figcaption></figure>}</header>
      {project.problem && <div className="case-content">
        <section><h2>Problem & objectives</h2><p>{project.problem}</p><h3>Solution overview</h3><p>{project.solution}</p></section>
        <section><h2>Role & contribution</h2><p>{project.role}</p><h3>{isCommercial ? "Platform capabilities" : "Areas of exploration"}</h3>
          <ul className="plain-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
        <section className="architecture"><h2>{isCommercial ? "Platform overview" : "Conceptual architecture"}</h2>
          <ol>{project.flow.map((step) => <li key={step}>{step}</li>)}</ol>
          <h3>{isCommercial ? "Technologies associated with the platform" : "Candidate technologies"}</h3><Tags items={project.stack} /></section>
        <section><h2>Technical considerations</h2><p>{project.challenge}</p></section>
        <section><h2>Implementation & evaluation</h2><p>{project.evaluation}</p></section>
      </div>}
      <StructuredData data={{ "@context": "https://schema.org", "@type": "CreativeWork", name: project.name, description: project.summary, url, ...(project.cover ? { image: new URL("/images/projects/" + project.cover, siteBase).href } : {}) }} />
      <StructuredData data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteBase.href },
        { "@type": "ListItem", position: 2, name: "Projects", item: new URL("/projects", siteBase).href },
        { "@type": "ListItem", position: 3, name: project.name, item: url },
      ] }} />
    </article>
    <section className="wrap section"><SectionHead title="Related projects." /><ProjectGrid entries={related} /></section><ContactCTA />
  </>;
}
