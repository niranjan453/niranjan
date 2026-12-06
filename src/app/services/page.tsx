import { ContactCTA, PageIntro, ServiceGrid, StructuredData } from "@/components/portfolio";
import { personal } from "@/data/personal";
import { services } from "@/data/services";
import { pageMetadata, siteBase } from "@/lib/site";

export const metadata = pageMetadata("Services", "Explore quotation-based freelance development services, from full stack engineering and mobile applications to applied AI and cloud deployment.", "/services");

export default function ServicesPage() {
  return <><PageIntro label="Freelance development" title="Services."><p>I build web applications, APIs and AI tools, and help maintain the systems that run them. I quote each project once we agree on the work.</p></PageIntro>
    <section className="wrap section after-intro" aria-label="Development services"><ServiceGrid /></section><ContactCTA />
    <StructuredData data={{ "@context": "https://schema.org", "@type": "ProfessionalService", name: personal.name, url: new URL("/services", siteBase).href, hasOfferCatalog: { "@type": "OfferCatalog", name: "Software engineering services", itemListElement: services.map(([key, title]) => ({ "@type": "Service", name: title, url: new URL("/services#" + key, siteBase).href })) } }} />
  </>;
}
