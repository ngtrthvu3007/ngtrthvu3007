import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { patterns } from "@/constants/patterns";
import type { Item } from "@/hooks/useItemList";
import { adminMessages } from "./adminMessages";
import { projects } from "./content";
import { blocksOf } from "./layoutRows";
import { asItem, listMedia } from "./media";
import type { Note } from "./noteData";
import { seoPages, shownSeo, siteSeo, withSaved } from "./seo";
import { notePath, projectPath } from "./site";
import type { SiteData } from "./siteData";

const { images: text } = adminMessages;
const root = join(process.cwd(), "public");

// The address of an image is its id: that is what pages and notes point at.
// The uploads come first, then the files that belong to the code.
export async function readImages(): Promise<Item[]> {
  const folders = await Promise.all(
    ["img", "media"].map(async (folder) =>
      (await readdir(join(root, folder), { recursive: true })).map((file) => `/${folder}/${file}`),
    ),
  );
  const files = [siteSeo.icon, ...folders.flat().filter((path) => patterns.imageFile.test(path))];
  const ofCode = files.toSorted().map(async (path) => asItem(path, (await stat(join(root, path))).size));
  return [...(await listMedia()), ...(await Promise.all(ofCode))];
}

export type ImageUse = { name: string; href?: string };

export function imageUses(notes: Note[], { master, rows, seo }: SiteData): Record<string, ImageUse[]> {
  const uses: (ImageUse & { path: string })[] = [
    { path: seo.site.image, name: text.everyPage },
    ...[seo.site.portrait, "/img/avatar.webp"].map((path) => ({ path, name: text.portrait, href: "/" })),
    ...[seo.site.icon, "/img/apple-touch-icon.png", "/img/favicon-192.png", "/img/favicon-512.png"].map((path) => ({
      path,
      name: text.siteIcon,
    })),
    ...seoPages(notes).map((page) => ({
      path: shownSeo(withSaved(page, seo), seo.site).image,
      name: page.name,
      href: page.path,
    })),
    ...master.certificates.items.map(({ picture = "", label }) => ({ path: picture, name: label, href: "/" })),
    ...blocksOf(rows).flatMap(({ kind, values }) =>
      kind === "image" ? [{ path: String(values.image), name: text.layout }] : [],
    ),
    ...projects.flatMap(({ name, media, features }) =>
      [media, ...features.items.map(({ image }) => image)].flatMap((image) =>
        image ? [{ path: image.src, name, href: projectPath(name) }] : [],
      ),
    ),
    ...notes.flatMap(({ slug, title, body }) =>
      [...body.matchAll(patterns.imageInText)].map(([path]) => ({ path, name: title, href: notePath(slug) })),
    ),
  ];
  return Object.fromEntries(
    [...Map.groupBy(uses, ({ path }) => path)].map(([path, found]) => [
      path,
      [...new Map(found.map(({ name, href }) => [name, { name, href }])).values()],
    ]),
  );
}
