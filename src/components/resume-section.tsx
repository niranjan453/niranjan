import Link from "next/link";
import { resumes } from "@/data/resumes";
import { availableResumes } from "@/lib/resumes";
import { ActionLink } from "./client";

export async function ResumeList() {
  const available = await availableResumes();
  return <div className="resume-list">{resumes.map((resume) => <article key={resume.id}>
    <h2>{resume.title}</h2><p>{resume.description}</p><ul className="tags">{resume.domains.map((domain) => <li key={domain}>{domain}</li>)}</ul>
    {available.some(({ id }) => id === resume.id) && <div className="actions">
      <Link className="button secondary" href={"/resumes/" + resume.filename} target="_blank" rel="noopener" aria-label={"View resume PDF for " + resume.title + " (opens in a new tab)"}>View resume PDF</Link>
      <ActionLink className="button secondary" href={"/resumes/" + resume.filename} event={"Download resume " + resume.id} download>Download PDF</ActionLink>
      <Link className="text-link" href={"/resume?send=" + resume.id + "#send-resume"}>Send to my email</Link>
    </div>}
  </article>)}</div>;
}

export function ResumeSection() {
  return <section className="wrap section split" aria-labelledby="resumes-heading">
    <div><h2 id="resumes-heading">Professional resumes.</h2><Link className="text-link" href="/resume">Explore resume options</Link></div>
    <ResumeList />
  </section>;
}
