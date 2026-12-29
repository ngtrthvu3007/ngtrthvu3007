import "server-only";
import { DeleteObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { imageTypes } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import type { ImageType } from "@/types/image";
import type { Item } from "@/types/item";
import { bucket, readBytes, s3, writeBytes } from "./s3";

export function makeImageItem(path: string, bytes = 0): Item {
  return { id: path, label: path, file: path, bytes };
}

// The key is the address without its first slash
function toKey(path: string) {
  return path.slice(1);
}

// ponytail: S3 lists 1000 files at a time and only the first page is read. Follow NextContinuationToken past that.
export async function listMedia() {
  if (!bucket) return [];

  try {
    const command = new ListObjectsV2Command({ Bucket: bucket, Prefix: "media/" });
    const { Contents = [] } = await s3.send(command);

    const newestFirst = Contents.toSorted((a, b) => Number(b.LastModified) - Number(a.LastModified));
    const images = newestFirst.map(({ Key, Size }) => makeImageItem(`/${Key}`, Size));

    return images.filter(({ id }) => patterns.uploadedImage.test(id));
  } catch (error) {
    console.error("The uploaded images cannot be listed", error);

    return [];
  }
}

export async function readMedia(path: string) {
  return patterns.uploadedImage.test(path) ? readBytes(toKey(path)) : undefined;
}

export async function writeMedia(path: string, bytes: Uint8Array, type: ImageType) {
  await writeBytes(toKey(path), bytes, imageTypes[type]);

  return makeImageItem(path, bytes.length);
}

export function deleteMedia(path: string) {
  const command = new DeleteObjectCommand({ Bucket: bucket, Key: toKey(path) });

  return s3.send(command);
}
