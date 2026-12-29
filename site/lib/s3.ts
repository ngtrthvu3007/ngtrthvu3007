import "server-only";
import { GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export const bucket = process.env.CONTENT_BUCKET;

export const s3 = new S3Client({
  maxAttempts: 2,
  // The S3 of this machine has no address for each bucket
  forcePathStyle: Boolean(process.env.AWS_ENDPOINT_URL),
});

// Only next dev goes on without S3
export function ignoreInDev(message: string, error: unknown) {
  if (process.env.NODE_ENV !== "development") throw error;

  const reason = error instanceof Error ? error.name : error;

  console.warn(message, reason);
}

export async function readBytes(key: string) {
  if (!bucket) return undefined;

  try {
    const { Body, ContentType = "" } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));

    if (!Body) return undefined;

    return { bytes: await Body.transformToByteArray(), type: ContentType };
  } catch (error) {
    if (error instanceof NoSuchKey) return undefined;

    throw error;
  }
}

export function writeBytes(key: string, bytes: Uint8Array, type: string) {
  const command = new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: type });

  return s3.send(command);
}
