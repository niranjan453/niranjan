import type { MetadataRoute } from "next";
import { navigation } from "@/data/personal";
import { projects } from "@/data/projects";
import { siteBase } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...navigation.map(({ href }) => href), "/privacy", ...projects.map(({ slug }) => "/projects/" + slug)]
    .map((path) => ({ url: new URL(path, siteBase).href }));
}
