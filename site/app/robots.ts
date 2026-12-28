import type { MetadataRoute } from "next";
import { patterns } from "@/constants/patterns";
import { site } from "@/constants/site";
import { getSiteData } from "@/lib/siteStore";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteData();
  const disallow = seo.site.closed.split(patterns.lineBreak).flatMap((address) => address.trim() || []);
  return { rules: { userAgent: "*", allow: "/", disallow }, sitemap: `${site.url}/sitemap.xml` };
}
