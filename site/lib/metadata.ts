import type { Metadata } from "next";
import { shareImageSize, site } from "@/constants/site";
import { messages } from "./messages";

const { locale, meta } = messages;

const siteImage = { url: "/img/og.jpg", alt: meta.imageAlt };

export const pageMetadata = (title: string, description: string, path: string, image = siteImage): Metadata => ({
  title,
  description,
  alternates: { canonical: path, types: { "application/rss+xml": [{ url: site.feed, title: meta.feedTitle }] } },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: locale.openGraph,
    url: path,
    title,
    description,
    images: [{ ...image, type: "image/jpeg", ...shareImageSize }],
  },
});
