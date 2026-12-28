import { adminMessages } from "@/constants/adminMessages";
import { portraitImage, siteIcons } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import type { FoundImage, ImageUse } from "@/types/image";
import type { Note } from "@/types/note";
import type { SiteData } from "@/types/site";
import { blocksOf } from "./layout";
import { notePath, projectPath } from "./paths";
import { seoPages, shownSeo, withSaved } from "./seo";

const { images: text } = adminMessages;

const imagesIn = (body: string) => [...body.matchAll(patterns.imageInText)].map(([path]) => path);

const siteWideUses = ({ seo }: SiteData): FoundImage[] => [
  { path: seo.site.image, name: text.everyPage },
  ...[seo.site.portrait, portraitImage].map((path) => ({ path, name: text.portrait, href: "/" })),
  ...[seo.site.icon, ...siteIcons].map((path) => ({ path, name: text.siteIcon })),
];

const pageUses = (notes: Note[], { projects, seo }: SiteData): FoundImage[] =>
  seoPages(notes, projects).map((page) => ({
    path: shownSeo(withSaved(page, seo), seo.site).image,
    name: page.name,
    href: page.path,
  }));

const certificateUses = ({ master }: SiteData): FoundImage[] =>
  master.certificates.items.map(({ picture = "", label }) => ({ path: picture, name: label, href: "/" }));

const layoutUses = ({ rows }: SiteData): FoundImage[] =>
  blocksOf(rows)
    .filter(({ kind }) => kind === "image")
    .map(({ values }) => ({ path: String(values.image), name: text.layout }));

const projectTextUses = ({ projects }: SiteData): FoundImage[] =>
  projects.flatMap(({ name, hidden, body }) =>
    imagesIn(body).map((path) => ({ path, name, href: hidden ? undefined : projectPath(name) })),
  );

const noteTextUses = (notes: Note[]): FoundImage[] =>
  notes.flatMap(({ slug, title, body }) => imagesIn(body).map((path) => ({ path, name: title, href: notePath(slug) })));

const withoutRepeats = (uses: FoundImage[]): ImageUse[] => [
  ...new Map(uses.map(({ name, href }) => [name, { name, href }])).values(),
];

export function imageUses(notes: Note[], data: SiteData): Record<string, ImageUse[]> {
  const uses = [
    ...siteWideUses(data),
    ...pageUses(notes, data),
    ...certificateUses(data),
    ...layoutUses(data),
    ...projectTextUses(data),
    ...noteTextUses(notes),
  ];
  const usesByPath = Map.groupBy(uses, ({ path }) => path);
  return Object.fromEntries([...usesByPath].map(([path, found]) => [path, withoutRepeats(found)]));
}
