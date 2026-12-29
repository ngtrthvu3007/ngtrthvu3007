import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { patterns } from "@/constants/patterns";
import { siteSeo } from "@/constants/seo";
import type { Item } from "@/types/item";
import { listMedia, makeImageItem } from "./media";

const root = join(process.cwd(), "public");

async function listFolder(folder: string) {
  const files = await readdir(join(root, folder), { recursive: true });

  // Windows gives back slashes, and an address has none
  return files.map((file) => `/${folder}/${file.replaceAll("\\", "/")}`);
}

async function readImage(path: string) {
  const { size } = await stat(join(root, path));

  return makeImageItem(path, size);
}

// The address of an image is its id: that is what pages and notes point at.
// The uploads come first, then the files that belong to the code.
export async function readImages(): Promise<Item[]> {
  const folders = await Promise.all([listFolder("img"), listFolder("media")]);
  const images = folders.flat().filter((path) => patterns.imageFile.test(path));
  const paths = [siteSeo.icon].concat(images).toSorted();

  const uploads = await listMedia();
  const ofCode = await Promise.all(paths.map(readImage));

  return uploads.concat(ofCode);
}
