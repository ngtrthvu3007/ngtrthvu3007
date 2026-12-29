import type { SeoPage, SeoValues, SiteSeo } from "@/types/seo";
import { adminMessages } from "./adminMessages";
import { adminPath } from "./adminPath";
import { messages } from "./messages";
import { site } from "./site";

const { seo: text } = adminMessages;
const { meta, nav } = messages;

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
  closed: "",
  feedTitle: meta.feedTitle,
};
export const limits = { title: 60, description: 160 };
export const shortestDescription = 110;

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
  href: `${adminPath}pages/home/#seo`,
};
