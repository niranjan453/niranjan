import type { Metadata } from "next";
import { personal } from "@/data/personal";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const siteBase = new URL(siteUrl || "http://localhost:3000");
export const analyticsEnabled = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true";
const shareImage = "/images/branding/og-image.webp";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [{ url: shareImage, alt: personal.brand }], siteName: personal.name },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}
