import { site } from "@/constants/site";
import { adminMessages } from "./adminMessages";
import { type Project, projects } from "./content";
import { fill, messages } from "./messages";
import type { Note } from "./notes";
import { notePath, projectPath } from "./site";

const { seo: text } = adminMessages;
const { meta, writing } = messages;

type SeoText = {
  title: string;
  description: string;
  shareTitle: string;
  shareText: string;
  image: string;
  imageAlt: string;
};
export type SeoValues = SeoText & { visible: boolean };
// An empty value falls back to the text that the page already has
export type SeoPage = { path: string; name: string; group: string; values: SeoValues; own: Partial<SeoText> };

export const siteImage = "/img/og.jpg";
export const limits = { title: 60, description: 160 };
const shortestDescription = 110;

const empty = { title: "", description: "", shareTitle: "", shareText: "", image: "", imageAlt: "", visible: true };
const siteImageText = { image: siteImage, imageAlt: meta.imageAlt };
const unless = (value: string, same: string) => (value === same ? "" : value);

export const homeSeo: SeoPage = {
  path: "/",
  name: text.home,
  group: text.pages,
  values: { ...empty, title: meta.title, description: meta.description },
  own: siteImageText,
};
export const writingSeo = (notes: Note[]): SeoPage => ({
  path: site.writing,
  name: writing.title,
  group: text.pages,
  values: empty,
  own: {
    ...siteImageText,
    title: `${writing.title} · ${site.name}`,
    description: fill(writing.lead, { count: notes.length }),
  },
});
export const projectSeo = ({ name, tagline, description, media }: Project): SeoPage => ({
  path: projectPath(name),
  name,
  group: text.projects,
  values: {
    ...empty,
    title: `${name}: ${tagline}`,
    ...(media && { image: `/img/projects/${name}.jpg`, imageAlt: media.alt }),
  },
  own: { ...siteImageText, description },
});
export const noteSeo = ({ slug, title, summary, description, shareText, image }: Note): SeoPage => ({
  path: notePath(slug),
  name: title,
  group: text.notes,
  values: {
    ...empty,
    description: unless(description, summary),
    shareText: unless(shareText, description),
    image,
  },
  own: { title, description: summary, imageAlt: title },
});
export const seoPages = (notes: Note[]) => [
  homeSeo,
  writingSeo(notes),
  ...projects.map(projectSeo),
  ...notes.map(noteSeo),
];

export function shownSeo({ values, own }: Pick<SeoPage, "values" | "own">): SeoText {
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

export function seoProblems(page: SeoPage) {
  const { title, description } = shownSeo(page);
  if (!page.values.visible) return [];
  return [
    title.length > limits.title && fill(text.longTitle, { count: title.length }),
    description.length > limits.description && fill(text.longDescription, { count: description.length }),
    description.length < shortestDescription && fill(text.shortDescription, { count: description.length }),
  ].filter((problem) => problem !== false);
}
