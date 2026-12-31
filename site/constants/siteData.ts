import type { Block, Row } from "@/types/layout";
import type { Entry } from "@/types/project";
import type { SiteData } from "@/types/site";
import { makeHomePage, makeProjectsPage, makeWritingPage } from "@/utils/page";
import { originalPalette } from "./colors";
import { certificates, stack, toolsDisplay } from "./content";
import { masterData } from "./masterData";
import { messages } from "./messages";
import { firstProjects } from "./projects";
import { siteSeo } from "./seo";

const { announcements, contact, footer, intro, nav, profile, projects, writing } = messages;

function makeLinks(id: string, name: string, direction: "row" | "column", labels: string[]): Block {
  return {
    id,
    kind: "links",
    values: { name, direction },
    links: labels.map((label) => ({ id: label })),
  };
}

const rows: Row[] = [
  {
    id: "header",
    name: "Header",
    widths: "1:1",
    sides: ["left", "right"],
    level: "center",
    columns: [
      [{ id: "logo", kind: "logo", values: {} }],
      [makeLinks("header-links", nav.label, "row", [nav.projects, nav.writing, nav.contact])],
    ],
  },
  { id: "page", name: "Page", widths: "1", columns: [[{ id: "content", kind: "content", values: {} }]] },
  {
    id: "contact",
    name: "Contact",
    widths: "1",
    columns: [
      [
        {
          id: "contact-form",
          kind: "contact",
          values: { title: contact.title, lead: contact.lead, showForm: true, email: profile.email },
        },
      ],
    ],
  },
  {
    id: "footer",
    name: "Footer",
    widths: "1:auto:auto",
    columns: [
      [
        { id: "footer-logo", kind: "logo", values: {} },
        { id: "made-by", kind: "text", values: { text: footer.madeBy, look: "normal" } },
        { id: "built-with", kind: "builtWith", values: { text: footer.builtWith }, links: [{ id: "tw-fuse" }] },
        { id: "copyright", kind: "text", values: { text: footer.copyright, look: "small" } },
      ],
      [makeLinks("site-links", footer.siteLabel, "column", [nav.projects, nav.writing, nav.rss])],
      [makeLinks("profile-links", footer.profilesLabel, "column", [nav.github, nav.linkedin, nav.cv])],
    ],
  },
];

const homeSections: Entry[] = [
  {
    id: "intro",
    values: {
      greeting: intro.greeting,
      say: intro.say,
      certificates: certificates.map(({ id }) => id),
      who: intro.who,
      work: intro.work,
      tools: stack,
      toolsDisplay: toolsDisplay.intro,
    },
  },
  {
    id: "projects",
    values: { title: projects.title, tools: [], toolsDisplay: toolsDisplay.projects },
  },
  {
    id: "announcements",
    values: { title: announcements.title, count: "5", tools: [], toolsDisplay: "icon-label" },
  },
  {
    id: "writing",
    values: { title: writing.title, count: "4", tools: [], toolsDisplay: "icon-label" },
  },
];

// The first state of the site, until something is saved
export const siteData: SiteData = {
  master: masterData,
  rows,
  pages: [
    makeHomePage(homeSections),
    makeProjectsPage(projects.title, projects.headline, projects.lead),
    makeWritingPage(writing.title, writing.headline, writing.lead),
  ],
  projects: firstProjects,
  announcements: [],
  writing: { search: true, filter: true, sorter: true, sort: "newest", pageSize: "10" },
  season: "auto",
  presence: false,
  colors: { draft: originalPalette, public: originalPalette, admin: originalPalette },
  seo: { site: siteSeo, pages: {} },
};
