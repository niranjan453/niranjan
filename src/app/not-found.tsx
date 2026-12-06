import Link from "next/link";
import { PageIntro } from "@/components/portfolio";

export default function NotFound() {
  return <PageIntro label="Error 404" title="Page not found."><p>The page may have moved or the address may be incorrect.</p>
    <div className="actions"><Link className="button primary" href="/">Back to home</Link><Link className="button secondary" href="/projects">Explore projects</Link></div>
  </PageIntro>;
}
