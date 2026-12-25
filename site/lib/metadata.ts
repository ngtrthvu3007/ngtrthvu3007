import type { Metadata } from "next";
import { shareImageSize, site } from "@/constants/site";
import { messages } from "./messages";
import { type SeoPage, shownSeo } from "./seo";

const { locale, meta } = messages;

export function pageMetadata(page: SeoPage): Metadata {
  const { title, description, shareTitle, shareText, image, imageAlt } = shownSeo(page);
  return {
    title,
    description,
    alternates: {
      canonical: page.path,
      types: { "application/rss+xml": [{ url: site.feed, title: meta.feedTitle }] },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: locale.openGraph,
      url: page.path,
      title: shareTitle,
      description: shareText,
      images: [{ url: image, alt: imageAlt, type: "image/jpeg", ...shareImageSize }],
    },
  };
}
