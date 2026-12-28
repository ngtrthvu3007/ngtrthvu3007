import type { Item, Value } from "@/hooks/useItemList";
import { changesOf, originalPalette, type Palette, type PaletteChanges, withChanges } from "./colors";
import { certificates, stack, toolsDisplay } from "./content";
import type { Block, Row } from "./layoutRows";
import { type MasterData, type MasterKey, masterData } from "./masterData";
import { messages } from "./messages";
import { type SeoData, siteSeo } from "./seo";

const { announcements, contact, footer, intro, nav, profile, projects, writing } = messages;

export type HomeSection = { id: string; hidden?: boolean; values: Record<string, Value> };
export type NoteSort = "newest" | "oldest";
// The list on the Writing page
export type WritingSettings = { search: boolean; filter: boolean; sorter: boolean; sort: NoteSort; pageSize: string };
type PaletteKey = "draft" | "public" | "admin";
type Pages = { rows: Row[]; home: HomeSection[]; writing: WritingSettings; seo: SeoData };
export type SiteData = Pages & { master: MasterData; colors: Record<PaletteKey, Palette> };
// What goes to S3: the items without the settings of their lists, and only the changed colours
export type SavedSite = Pages & {
  master: Partial<Record<MasterKey, Item[]>>;
  colors: Partial<Record<PaletteKey, PaletteChanges>>;
};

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

const home: HomeSection[] = [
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
  writing: { search: true, filter: true, sorter: true, sort: "newest", pageSize: "10" },
  colors: { draft: originalPalette, public: originalPalette, admin: originalPalette },
  seo: { site: siteSeo, pages: {} },
};

// The images are the files of the site, read again each time
export const pack = ({ master: { images: _images, ...master }, colors, ...pages }: SiteData): SavedSite => ({
  ...pages,
  master: Object.fromEntries(Object.entries(master).map(([key, { items }]) => [key, items])),
  colors: { draft: changesOf(colors.draft), public: changesOf(colors.public), admin: changesOf(colors.admin) },
});
// A part that is newer than the saved file starts with its first state
export const unpack = ({ master, colors, seo, ...pages }: SavedSite): SiteData => ({
  ...siteData,
  ...pages,
  master: Object.fromEntries(
    Object.entries(siteData.master).map(([key, type]) => [
      key,
      { ...type, items: master[key as MasterKey] ?? type.items },
    ]),
  ) as MasterData,
  colors: {
    draft: withChanges(colors.draft),
    public: withChanges(colors.public),
    admin: withChanges(colors.admin),
  },
  seo: { site: { ...siteSeo, ...seo.site }, pages: seo.pages },
});
