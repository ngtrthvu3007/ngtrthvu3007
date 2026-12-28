import { adminMessages } from "@/constants/adminMessages";
import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import { emptySeo, homeSeo, limits, shortestDescription } from "@/constants/seo";
import { site } from "@/constants/site";
import type { Project } from "@/types/project";
import type { SeoData, SeoNote, SeoPage, SeoText, SiteSeo } from "@/types/seo";
import { notePath, projectPath } from "./paths";
import { fill } from "./text";

const { seo: text } = adminMessages;
const { writing } = messages;

export const writingSeo = (notes: SeoNote[]): SeoPage => ({
  path: site.writing,
  name: writing.title,
  group: text.pages,
  values: emptySeo,
  own: {
    title: `${writing.title} · {site}`,
    description: fill(writing.lead, { count: notes.length }),
  },
});
// The SEO of a project and of a note is part of it, so it is saved and published with it
export const projectSeo = ({ name, summary, seo }: Project): SeoPage => ({
  path: projectPath(name),
  name,
  group: text.projects,
  values: seo,
  own: { title: name, description: summary, imageAlt: name },
  href: `/admin/projects/${name}/#seo`,
});
export const noteSeo = ({ slug, title, summary, seo }: SeoNote): SeoPage => ({
  path: notePath(slug),
  name: title,
  group: text.notes,
  values: seo,
  own: { title, description: summary, imageAlt: title },
  href: `/admin/notes/${slug}/#seo`,
});
export const seoPages = (notes: SeoNote[], projects: Project[]) => [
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
