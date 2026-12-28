import { patterns } from "@/constants/patterns";
import { site } from "@/constants/site";
import { adminMessages } from "./adminMessages";
import { type Project, projects } from "./content";
import { fill, messages } from "./messages";
import type { Note } from "./noteData";
import { notePath, projectPath } from "./site";

const { seo: text } = adminMessages;
const { meta, nav, writing } = messages;

type SeoText = {
  title: string;
  description: string;
  shareTitle: string;
  shareText: string;
  image: string;
  imageAlt: string;
};
export type SeoValues = SeoText & { visible: boolean };
// An empty value falls back to the text that the page already has. With a href, it is changed there.
export type SeoPage = { path: string; name: string; group: string; values: SeoValues; own: Partial<SeoText>; href?: string };
export type SiteSeo = {
  live: boolean;
  name: string;
  icon: string;
  image: string;
  imageAlt: string;
  person: string;
  otherNames: string;
  jobTitle: string;
  portrait: string;
  profiles: string[];
  closed: string;
  feedTitle: string;
};
export type SeoData = { site: SiteSeo; pages: Record<string, SeoValues> };

export const siteSeo: SiteSeo = {
  live: true,
  name: site.name,
  icon: "/favicon.ico",
  image: "/img/og.jpg",
  imageAlt: meta.imageAlt,
  person: site.author,
  otherNames: "Vũ, Vincent, ngtrthvu",
  jobTitle: meta.jobTitle,
  portrait: "/img/avatar.webp",
  profiles: [nav.github, nav.linkedin],
  closed: "/admin/",
  feedTitle: meta.feedTitle,
};
export const limits = { title: 60, description: 160 };
const shortestDescription = 110;

export const emptySeo: SeoValues = {
  title: "",
  description: "",
  shareTitle: "",
  shareText: "",
  image: "",
  imageAlt: "",
  visible: true,
};

export const homeSeo: SeoPage = {
  path: "/",
  name: text.home,
  group: text.pages,
  values: { ...emptySeo, title: meta.title, description: meta.description },
  own: {},
};
export const writingSeo = (notes: Note[]): SeoPage => ({
  path: site.writing,
  name: writing.title,
  group: text.pages,
  values: emptySeo,
  own: {
    title: `${writing.title} · {site}`,
    description: fill(writing.lead, { count: notes.length }),
  },
});
export const projectSeo = ({ name, tagline, description, media }: Project): SeoPage => ({
  path: projectPath(name),
  name,
  group: text.projects,
  values: {
    ...emptySeo,
    title: `${name}: ${tagline}`,
    ...(media && { image: `/img/projects/${name}.jpg`, imageAlt: media.alt }),
  },
  own: { description },
});
// The SEO of a note is part of the note, so it is saved and published with it
export const noteSeo = ({ slug, title, summary, seo }: Pick<Note, "slug" | "title" | "summary" | "seo">): SeoPage => ({
  path: notePath(slug),
  name: title,
  group: text.notes,
  values: seo,
  own: { title, description: summary, imageAlt: title },
  href: `/admin/notes/${slug}/#seo`,
});
export const seoPages = (notes: Note[]) => [
  homeSeo,
  writingSeo(notes),
  ...projects.map(projectSeo),
  ...notes.map(noteSeo),
];

export const withSaved = (page: SeoPage, { pages }: SeoData): SeoPage => ({
  ...page,
  values: pages[page.path] ?? page.values,
});

// What a page shows where its own SEO values are empty
export const fallbackSeo = ({ values, own }: SeoPage, siteWide: SiteSeo): Partial<SeoText> => ({
  ...own,
  title: own.title && fill(own.title, { site: siteWide.name }),
  image: siteWide.image,
  imageAlt: values.image ? own.imageAlt : siteWide.imageAlt,
});

export function shownSeo(page: SeoPage, siteWide: SiteSeo): SeoText {
  const { values } = page;
  const own = fallbackSeo(page, siteWide);
  const pick = (key: keyof SeoText) => values[key]?.trim() || own[key] || "";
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

export const canShare = (image: string) => patterns.shareImage.test(image);

// ponytail: a wrong picture size shows only in the panel, which loads the picture. Add it here once images store it.
export function seoProblems(page: SeoPage, pages: SeoPage[], siteWide: SiteSeo) {
  const { title, description, image } = shownSeo(page, siteWide);
  if (!page.values.visible) return [];
  const sameTitle = (other: SeoPage) =>
    other.path !== page.path &&
    other.values.visible &&
    shownSeo(other, siteWide).title.toLowerCase() === title.toLowerCase();
  return [
    !title && text.noTitle,
    title !== "" && pages.some(sameTitle) && text.repeatedTitle,
    !canShare(image) && text.wrongType,
    title.length > limits.title && fill(text.longTitle, { count: title.length }),
    description.length > limits.description && fill(text.longDescription, { count: description.length }),
    description.length < shortestDescription && fill(text.shortDescription, { count: description.length }),
  ].filter((problem) => problem !== false);
}
