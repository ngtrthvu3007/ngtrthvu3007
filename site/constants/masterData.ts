import type { MasterType } from "@/types/masterData";
import { adminMessages } from "./adminMessages";
import { certificates, originalProjects } from "./content";
import { messages } from "./messages";
import { noteTags } from "./noteTags";
import { site } from "./site";
import { tools } from "./tools";

const { master: text } = adminMessages;
const { nav } = messages;
const { closing, building, soon } = messages.projects;

const links: { label: string; href: string; external?: boolean; icon?: string }[] = [
  { label: nav.projects, href: "/#projects" },
  { label: nav.writing, href: site.writing },
  { label: nav.contact, href: "#contact" },
  { label: nav.rss, href: site.feed },
  { label: nav.github, href: site.github, external: true },
  { label: nav.linkedin, href: site.linkedin, external: true },
  { label: nav.cv, href: site.cv, external: true },
  { label: messages.profile.email, href: `mailto:${site.email}` },
  { label: text.phone, href: `tel:${site.phone}` },
  { label: "tw-fuse", href: "https://www.npmjs.com/package/tw-fuse", external: true, icon: "tw-fuse" },
  { label: "local-console", href: `${site.github}/local-console`, external: true, icon: "local-console" },
];

// One entry is one kind of master data. The rest of the admin points at items by id.
export const masterData = {
  links: {
    label: text.links,
    detail: { label: text.address, required: true, link: true },
    external: true,
    icon: true,
    version: true,
    items: links.map(({ href, ...link }) => ({ ...link, id: link.label, detail: href })),
  },
  // One logo, so this is a form and not a list
  logo: { label: text.logo, items: [{ id: "logo", label: site.logo.name, detail: site.logo.ending }] },
  certificates: {
    label: text.certificates,
    detail: { label: text.certificateLink, required: true, link: true },
    picture: true,
    short: true,
    items: certificates.map(({ href, ...certificate }) => ({ ...certificate, detail: href })),
  },
  icons: {
    label: text.icons,
    items: [
      ...tools.flatMap(({ id, icon }) => (icon ? [{ id, label: id, file: icon }] : [])),
      ...originalProjects.map(({ name }) => ({ id: name, label: name, file: `/projects/${name}.svg` })),
      ...["released", "beta", "building", "soon"].map((id) => ({ id, label: id, file: `/stages/${id}.svg` })),
    ],
  },
  // The files in public/, read by the panel layout. They have a page of their own instead of a tab.
  images: { label: adminMessages.images.title, items: [] },
  tools: {
    label: text.tools,
    icon: true,
    items: tools.map(({ id, label, icon }) => ({ id, label, icon: icon && id })),
  },
  files: {
    label: text.files,
    extensions: true,
    icon: true,
    items: [
      { id: "icon", label: text.icon, extensions: [".svg"] },
      { id: "image", label: text.image, extensions: [".jpg", ".jpeg", ".png", ".webp"] },
      { id: "video", label: text.video, extensions: [".mp4", ".webm"] },
      { id: "text", label: text.textFile, extensions: [".txt", ".md", ".pdf"] },
    ],
  },
  catalogs: {
    label: text.catalogs,
    items: [{ id: "first", label: text.firstCatalog }],
  },
  topics: {
    label: text.topics,
    catalog: true,
    detail: { label: text.key, required: true },
    items: Object.entries(noteTags).map(([id, label]) => ({ id, label, detail: id, catalog: "first" })),
  },
  kinds: {
    label: text.kinds,
    detail: { label: text.closing },
    items: (["app", "package", "tool", "infrastructure", "experiment"] as const).map((id) => ({
      id,
      label: id,
      detail: closing[id],
    })),
  },
  stages: {
    label: text.stages,
    detail: { label: text.closing },
    icon: true,
    items: [
      { id: "released", label: text.released, icon: "released" },
      { id: "beta", label: text.beta, icon: "beta" },
      { id: "building", label: building, detail: closing.building, icon: "building" },
      { id: "soon", label: soon, detail: closing.soon, icon: "soon" },
    ],
  },
} satisfies Record<string, MasterType>;
