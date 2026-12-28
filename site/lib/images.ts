import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { patterns } from "@/constants/patterns";
import { siteSeo } from "@/constants/seo";
import type { Item } from "@/types/item";
import { asItem, listMedia } from "./media";

const root = join(process.cwd(), "public");

// The address of an image is its id: that is what pages and notes point at.
// The uploads come first, then the files that belong to the code.
export async function readImages(): Promise<Item[]> {
  const folders = await Promise.all(
    ["img", "media"].map(async (folder) =>
      // Windows gives back slashes, and an address has none
      (await readdir(join(root, folder), { recursive: true })).map((file) => `/${folder}/${file.replaceAll("\\", "/")}`),
    ),
  );
  const files = [siteSeo.icon, ...folders.flat().filter((path) => patterns.imageFile.test(path))];
  const ofCode = files.toSorted().map(async (path) => asItem(path, (await stat(join(root, path))).size));
  return [...(await listMedia()), ...(await Promise.all(ofCode))];
}
