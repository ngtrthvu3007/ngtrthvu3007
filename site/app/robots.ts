import type { MetadataRoute } from "next";
import { patterns } from "@/constants/patterns";
import { site } from "@/constants/site";
import { getSiteData } from "@/lib/siteStore";
import { splitText } from "@/utils/text";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSiteData();
  const disallow = splitText(seo.site.closed, patterns.lineBreak);

  return {
    rules: { userAgent: "*", allow: "/", disallow },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
