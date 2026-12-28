import type { Block, Row } from "@/types/layout";
import type { Entry } from "@/types/project";
import type { SiteData } from "@/types/site";
import { originalPalette } from "./colors";
import { certificates, stack, toolsDisplay } from "./content";
import { masterData } from "./masterData";
import { messages } from "./messages";
import { firstProjects } from "./projects";
import { siteSeo } from "./seo";

const { announcements, contact, footer, intro, nav, profile, projects, writing } = messages;

const links = (id: string, name: string, direction: "row" | "column", labels: string[]): Block => ({
  id,
  kind: "links",
  values: { name, direction },
  links: labels.map((label) => ({ id: label })),
});
const noTools = { tools: [], toolsDisplay: "icon-label" };

const rows: Row[] = [
  {
    id: "header",
    name: "Header",
    widths: "1:1",
    sides: ["left", "right"],
    level: "center",
    columns: [
      [{ id: "logo", kind: "logo", values: { home: true } }],
      [links("header-links", nav.label, "row", [nav.projects, nav.writing, nav.contact])],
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
      [links("site-links", footer.siteLabel, "column", [nav.projects, nav.writing, nav.rss])],
      [links("profile-links", footer.profilesLabel, "column", [nav.github, nav.linkedin, nav.cv])],
    ],
  },
];

const home: Entry[] = [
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
  { id: "projects", values: { title: projects.title, tools: [], toolsDisplay: toolsDisplay.projects } },
  { id: "announcements", values: { title: announcements.title, count: "5", ...noTools } },
  { id: "writing", values: { title: writing.title, count: "4", ...noTools } },
];

// The first state of the site, until something is saved
export const siteData: SiteData = {
  master: masterData,
  rows,
  home,
  projects: firstProjects,
  writing: { search: true, filter: true, sorter: true, sort: "newest", pageSize: "10" },
  colors: { draft: originalPalette, public: originalPalette, admin: originalPalette },
  seo: { site: siteSeo, pages: {} },
};
