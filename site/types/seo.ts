import type { Note } from "./note";

export type SeoText = {
  title: string;
  description: string;
  shareTitle: string;
  shareText: string;
  image: string;
  imageAlt: string;
};
export type SeoValues = SeoText & { visible: boolean };
// An empty value falls back to the text that the page already has. It is changed in the admin at href.
export type SeoPage = {
  path: string;
  name: string;
  group: string;
  values: SeoValues;
  own: Partial<SeoText>;
  href: string;
};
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

export type SeoNote = Pick<Note, "slug" | "title" | "summary" | "seo">;
