import "server-only";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { patterns } from "@/constants/patterns";
import { adminMessages } from "./adminMessages";
import { InputError } from "./adminInput";
import { toSlug } from "./slug";
import { listObjects, writePicture } from "./storage";

export type Picture = { key: string; src: string; width: number; height: number };

const maxBytes = 4 * 1024 * 1024;
const maxWidth = 2200;
const maxHeight = 16_000;
const formats = ["jpeg", "png", "webp"];

const { errors } = adminMessages;

export async function savePicture(file: unknown): Promise<Picture> {
  if (!(file instanceof File) || file.size > maxBytes) throw new InputError(errors.picture);

  const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
  const format = await image.metadata().then(
    (metadata) => metadata.format,
    () => "",
  );
  if (!formats.includes(format ?? "")) throw new InputError(errors.picture);

  const { data, info } = await image
    .rotate()
    .resize({ width: maxWidth, height: maxHeight, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
    .catch(() => {
      throw new InputError(errors.picture);
    });

  const name = toSlug(file.name.replace(patterns.fileExtension, "")).slice(0, 60) || "picture";
  const { width, height } = info;
  const key = `media/${new Date().getFullYear()}/${name}-${randomBytes(4).toString("hex")}-${width}x${height}.webp`;
  await writePicture(key, data);
  return { key, src: `/${key}`, width, height };
}

export async function readPictures(): Promise<Picture[]> {
  const objects = await listObjects("media/");
  return objects
    .toSorted((first, second) => Number(second.LastModified) - Number(first.LastModified))
    .flatMap(({ Key: key = "" }) => {
      const size = key.match(patterns.mediaKey);
      return size ? [{ key, src: `/${key}`, width: Number(size[1]), height: Number(size[2]) }] : [];
    });
}
