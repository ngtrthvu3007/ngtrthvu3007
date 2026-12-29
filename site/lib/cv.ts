import "server-only";
import { HeadObjectCommand, NotFound } from "@aws-sdk/client-s3";
import { dayOf } from "@/utils/note";
import { bucket, readBytes, s3, writeBytes } from "./s3";

const key = "files/cv.pdf";

export function readCv() {
  return readBytes(key);
}

export async function findCvDay() {
  if (!bucket) return undefined;

  try {
    const { LastModified } = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));

    return LastModified && dayOf(LastModified);
  } catch (error) {
    if (!(error instanceof NotFound)) console.error("The CV cannot be found", error);

    return undefined;
  }
}

export function writeCv(bytes: Uint8Array) {
  return writeBytes(key, bytes, "application/pdf");
}
