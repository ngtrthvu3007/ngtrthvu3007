import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  paginateListObjectsV2,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from "@aws-sdk/client-s3";

const Bucket = process.env.CONTENT_BUCKET;
const s3 = new S3Client({ maxAttempts: 2, forcePathStyle: Boolean(process.env.AWS_ENDPOINT_URL) });

export const storageReady = Boolean(Bucket);

export class ConflictError extends Error {}

const hasStatus = (error: unknown, codes: number[]) =>
  error instanceof S3ServiceException && codes.includes(error.$metadata.httpStatusCode ?? 0);

export async function readObject(Key: string) {
  if (!Bucket) return null;
  try {
    return await s3.send(new GetObjectCommand({ Bucket, Key }));
  } catch (error) {
    if (error instanceof S3ServiceException && error.name === "NoSuchKey") return null;
    throw error;
  }
}

export async function readJson<T>(key: string): Promise<{ value: T; version: string } | null> {
  const object = await readObject(key);
  if (!object?.Body || !object.ETag) return null;
  return { value: JSON.parse(await object.Body.transformToString()) as T, version: object.ETag };
}

export async function listObjects(Prefix: string) {
  if (!Bucket) return [];
  const pages = await Array.fromAsync(paginateListObjectsV2({ client: s3 }, { Bucket, Prefix }));
  return pages.flatMap((page) => page.Contents ?? []);
}

export async function writeJson(Key: string, value: unknown, version: string | null) {
  try {
    const { ETag = null } = await s3.send(
      new PutObjectCommand({
        Bucket,
        Key,
        Body: JSON.stringify(value),
        ContentType: "application/json",
        ...(version ? { IfMatch: version } : { IfNoneMatch: "*" }),
      }),
    );
    return ETag;
  } catch (error) {
    if (hasStatus(error, [404, 409, 412])) throw new ConflictError();
    throw error;
  }
}

export const writePicture = (Key: string, Body: Buffer) =>
  s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: "image/webp", IfNoneMatch: "*" }));

export const deleteObject = (Key: string) => s3.send(new DeleteObjectCommand({ Bucket, Key }));
