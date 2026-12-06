import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { NavMenu, Themes } from "@/components/client";
import { Brand, Footer, StructuredData } from "@/components/portfolio";
import { personal, education, experience } from "@/data/personal";
import { analyticsEnabled, siteBase, siteUrl } from "@/lib/site";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteBase,
  title: { default: personal.name + " · " + personal.title, template: "%s | " + personal.name },
  icons: { icon: "/images/branding/favicon.webp" },
  robots: { index: Boolean(siteUrl), follow: Boolean(siteUrl) },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <body><Themes>
      <a href="#main" className="skip">Skip to content</a>
      <header className="site-header"><div className="wrap nav-inner"><Brand /><NavMenu /></div></header>
      <main id="main" tabIndex={-1}>{children}</main><Footer />
      {analyticsEnabled && <Analytics />}
      <StructuredData data={{
        "@context": "https://schema.org", "@graph": [
          { "@type": "Person", "@id": new URL("#person", siteBase).href, name: personal.name, jobTitle: personal.title,
            url: siteBase.href, worksFor: { "@type": "Organization", name: experience[0].organization },
            affiliation: { "@type": "EducationalOrganization", name: education.university },
            email: personal.email, telephone: personal.phone, sameAs: [personal.github, personal.linkedin] },
          { "@type": "WebSite", name: personal.name, url: siteBase.href, publisher: { "@id": new URL("#person", siteBase).href } },
        ],
      }} />
    </Themes></body>
  </html>;
}
