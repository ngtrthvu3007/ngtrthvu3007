import type { Metadata } from "next";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import { emptySeo, homeSeo, limits, shortestDescription } from "@/constants/seo";
import { shareImageSize, site } from "@/constants/site";
import type { Project } from "@/types/project";
import type { SeoData, SeoNote, SeoPage, SeoText, SiteSeo } from "@/types/seo";
import type { Page } from "@/types/site";
import { homeId, notePath, pageLead, pagePath, projectPath } from "./page";
import { fillText } from "./text";

const { seo: text } = adminMessages;
const { locale } = messages;

export function pageSeo(page: Page, noteCount: number): SeoPage {
  if (page.id === homeId) return homeSeo;

  return {
    path: pagePath(page.id),
    name: page.name,
    group: text.pages,
    values: emptySeo,
    own: { title: `${page.name} · {site}`, description: pageLead(page, noteCount) },
    href: `${adminPath}pages/${page.id}/#seo`,
  };
}

// The SEO of a project and of a note is part of it, so it is saved and published with it
export function projectSeo({ name, summary, seo }: Project): SeoPage {
  return {
    path: projectPath(name),
    name,
    group: text.projects,
    values: seo,
    own: { title: name, description: summary, imageAlt: name },
    href: `${adminPath}projects/${name}/#seo`,
  };
}

export function noteSeo({ slug, title, summary, seo }: SeoNote): SeoPage {
  return {
    path: notePath(slug),
    name: title,
    group: text.notes,
    values: seo,
    own: { title, description: summary, imageAlt: title },
    href: `${adminPath}notes/${slug}/#seo`,
  };
}

export function seoPages(notes: SeoNote[], projects: Project[], pages: Page[]) {
  const ofPages = pages.map((page) => pageSeo(page, notes.length));
  const ofProjects = projects.map(projectSeo);
  const ofNotes = notes.map(noteSeo);

  return [ofPages, ofProjects, ofNotes].flat();
}

export function withSavedSeo(page: SeoPage, { pages }: SeoData): SeoPage {
  const values = pages[page.path] ?? page.values;

  return { ...page, values };
}

// What a page shows where its own SEO values are empty
export function fallbackSeo({ values, own }: SeoPage, siteWide: SiteSeo): Partial<SeoText> {
  const title = own.title && fillText(own.title, { site: siteWide.name });
  const imageAlt = values.image ? own.imageAlt : siteWide.imageAlt;

  return { ...own, title, image: siteWide.image, imageAlt };
}

export function shownSeo(page: SeoPage, siteWide: SiteSeo): SeoText {
  const { values } = page;
  const fallback = fallbackSeo(page, siteWide);

  const pick = (key: keyof SeoText) => values[key]?.trim() || fallback[key] || "";

  const title = pick("title");
  const description = pick("description");

  return {
    title,
    description,
    shareTitle: pick("shareTitle") || title,
    shareText: pick("shareText") || description,
    image: pick("image"),
    imageAlt: pick("imageAlt"),
  };
}

export function canShareImage(image: string) {
  return patterns.shareImage.test(image);
}

function hasTitle(page: SeoPage, title: string, siteWide: SiteSeo) {
  const shown = shownSeo(page, siteWide);

  return shown.title.toLowerCase() === title.toLowerCase();
}

// ponytail: a wrong picture size shows only in the panel, which loads the picture. Add it here once images store it.
export function seoProblems(page: SeoPage, pages: SeoPage[], siteWide: SiteSeo) {
  if (!page.values.visible) return [];

  const { title, description, image } = shownSeo(page, siteWide);
  const others = pages.filter(({ path, values }) => path !== page.path && values.visible);
  const isRepeated = title !== "" && others.some((other) => hasTitle(other, title, siteWide));

  const problems = [
    !title && text.noTitle,
    isRepeated && text.repeatedTitle,
    !canShareImage(image) && text.wrongType,
    title.length > limits.title && fillText(text.longTitle, { count: title.length }),
    description.length > limits.description && fillText(text.longDescription, { count: description.length }),
    description.length < shortestDescription && fillText(text.shortDescription, { count: description.length }),
  ];

  return problems.filter((problem) => problem !== false);
}

export function pageMetadata(original: SeoPage, seo: SeoData): Metadata {
  const page = withSavedSeo(original, seo);
  const shown = shownSeo(page, seo.site);

  const feed = {
    url: site.feed,
    title: seo.site.feedTitle,
  };

  const shareImage = {
    url: shown.image,
    alt: shown.imageAlt,
    width: shareImageSize.width,
    height: shareImageSize.height,
  };

  const metadata: Metadata = {
    title: shown.title,
    description: shown.description,
    alternates: {
      canonical: page.path,
      types: { "application/rss+xml": [feed] },
    },
    openGraph: {
      type: "website",
      siteName: seo.site.name,
      locale: locale.openGraph,
      url: page.path,
      title: shown.shareTitle,
      description: shown.shareText,
      images: [shareImage],
    },
  };

  // Only set when needed: even an empty value would replace the rule of the whole site
  if (!page.values.visible) {
    metadata.robots = { index: false };
  }

  return metadata;
}

type Step = { name: string; path: string };

export function authorData(seo: SeoData) {
  return {
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: seo.site.person,
    url: `${site.url}/`,
  };
}

export function breadcrumbData(seo: SeoData, pages: Step[]) {
  const home: Step = { name: seo.site.name, path: "/" };
  const steps = [home].concat(pages);

  return {
    "@type": "BreadcrumbList",
    itemListElement: steps.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: site.url + path,
    })),
  };
}
