import { ContactCTA, PageIntro, ProjectGrid } from "@/components/portfolio";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Projects", "Commercial mobility and e-commerce work alongside independent projects in AI, accessibility and environmental intelligence.", "/projects");

export default function ProjectsPage() {
  return <><PageIntro label="Six case studies" title="Project index."><p>Commercial software and independent projects across logistics, e-commerce, accessibility, career technology, environmental intelligence and document AI.</p></PageIntro>
    <section className="wrap section after-intro" aria-label="Portfolio projects"><ProjectGrid /></section><ContactCTA /></>;
}
