import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { patterns } from "@/constants/patterns";
import type { Item } from "@/hooks/useItemList";
import { adminMessages } from "./adminMessages";
import { projects } from "./content";
import type { Note } from "./notes";
import { seoPages, shownSeo, siteImage } from "./seo";
import { notePath, projectPath } from "./site";

const { images: text } = adminMessages;
const root = join(process.cwd(), "public");

// The address of an image is its id: that is what pages and notes point at
export async function readImages(): Promise<Item[]> {
  const folders = await Promise.all(
    ["img", "media"].map(async (folder) =>
      (await readdir(join(root, folder), { recursive: true })).map((file) => `/${folder}/${file}`),
    ),
  );
  const files = folders.flat().filter((path) => patterns.imageFile.test(path));
  return Promise.all(
    files.toSorted().map(async (path) => ({
      id: path,
      label: path,
      file: path,
      bytes: (await stat(join(root, path))).size,
    })),
  );
}

export type ImageUse = { name: string; href?: string };

export function imageUses(notes: Note[]): Record<string, ImageUse[]> {
  const uses: (ImageUse & { path: string })[] = [
    { path: siteImage, name: text.everyPage },
    { path: "/img/avatar.webp", name: text.portrait, href: "/" },
    ...["apple-touch-icon", "favicon-192", "favicon-512"].map((name) => ({
      path: `/img/${name}.png`,
      name: text.siteIcon,
    })),
    ...seoPages(notes).map((page) => ({ path: shownSeo(page).image, name: page.name, href: page.path })),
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
