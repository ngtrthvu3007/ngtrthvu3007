import type { Metadata } from "next";
import { messages } from "@/constants/messages";
import { shareImageSize, site } from "@/constants/site";
import type { SeoData, SeoPage } from "@/types/seo";
import { shownSeo, withSaved } from "./seo";

const { locale } = messages;

export function pageMetadata(original: SeoPage, seo: SeoData): Metadata {
  const page = withSaved(original, seo);
  const { title, description, shareTitle, shareText, image, imageAlt } = shownSeo(page, seo.site);
  return {
    title,
    description,
    ...(!page.values.visible && { robots: { index: false } }),
    alternates: {
      canonical: page.path,
      types: { "application/rss+xml": [{ url: site.feed, title: seo.site.feedTitle }] },
    },
    openGraph: {
      type: "website",
      siteName: seo.site.name,
      locale: locale.openGraph,
      url: page.path,
      title: shareTitle,
      description: shareText,
      images: [{ url: image, alt: imageAlt, ...shareImageSize }],
    },
  };
}
