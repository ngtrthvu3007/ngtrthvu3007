import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { imageTypes } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import type { Item } from "@/types/item";
import { bucket, s3 } from "./s3";

export const asItem = (path: string, bytes = 0): Item => ({ id: path, label: path, file: path, bytes });
// The key is the address without its first slash
const keyOf = (path: string) => path.slice(1);

// ponytail: S3 lists 1000 files at a time and only the first page is read. Follow NextContinuationToken past that.
export async function listMedia() {
  if (!bucket) return [];
  try {
    const { Contents = [] } = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: "media/" }));
    return Contents.toSorted((a, b) => Number(b.LastModified) - Number(a.LastModified))
      .map(({ Key, Size }) => asItem(`/${Key}`, Size))
      .filter(({ id }) => patterns.uploadedImage.test(id));
  } catch (error) {
    console.error("The uploaded images cannot be listed", error);
    return [];
  }
}

export async function readMedia(path: string) {
  if (!bucket || !patterns.uploadedImage.test(path)) return undefined;
  try {
    const { Body, ContentType } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: keyOf(path) }));
    return Body && { bytes: await Body.transformToByteArray(), type: ContentType ?? "" };
  } catch (error) {
    if (error instanceof NoSuchKey) return undefined;
    throw error;
  }
}

export async function writeMedia(path: string, bytes: Uint8Array, type: keyof typeof imageTypes) {
  await s3.send(
    new PutObjectCommand({ Bucket: bucket, Key: keyOf(path), Body: bytes, ContentType: imageTypes[type] }),
  );
  return asItem(path, bytes.length);
}

export const deleteMedia = (path: string) =>
  s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: keyOf(path) }));
