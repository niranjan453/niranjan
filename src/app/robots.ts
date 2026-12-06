import type { MetadataRoute } from "next";
import { siteBase, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return siteUrl ? { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: new URL("/sitemap.xml", siteBase).href }
    : { rules: { userAgent: "*", disallow: "/" } };
}
