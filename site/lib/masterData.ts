import { profileLinks, siteLinks } from "@/components/SiteFooter";
import { headerLinks } from "@/components/SiteHeader";
import { noteTags } from "@/constants/noteTags";
import { site } from "@/constants/site";
import { tools } from "@/constants/tools";
import type { Detail, Item } from "@/hooks/useItemList";
import { adminMessages } from "./adminMessages";
import { projects } from "./content";
import { messages } from "./messages";

export type MasterType = {
  label: string;
  detail?: Detail;
  icon?: boolean;
  external?: boolean;
  extensions?: boolean;
  catalog?: boolean;
  items: Item[];
};

const { master: text } = adminMessages;
const { closing, building, soon } = messages.projects;

const links: { label: string; href: string; external?: boolean }[] = [
  ...headerLinks,
  ...siteLinks,
  ...profileLinks,
  { label: messages.profile.email, href: `mailto:${site.email}` },
  { label: text.phone, href: `tel:${site.phone}` },
  { label: text.badge, href: site.awsCertificate, external: true },
];

// One entry is one kind of master data. The rest of the admin points at items by id.
export const masterData = {
  links: {
    label: text.links,
    detail: { label: text.address, required: true, link: true },
    external: true,
    items: [
      ...new Map(
        links.map(({ label, href, external }) => [label, { id: label, label, detail: href, external }]),
      ).values(),
    ],
  },
  icons: {
    label: text.icons,
    items: [
      ...tools.flatMap(({ id, icon }) => (icon ? [{ id, label: id, file: icon }] : [])),
      ...projects.map(({ name }) => ({ id: name, label: name, file: `/projects/${name}.svg` })),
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

export type MasterKey = keyof typeof masterData;
export type MasterData = Record<MasterKey, MasterType>;

export const isMasterTab = (key: string): key is MasterKey => key !== "images" && Object.hasOwn(masterData, key);
