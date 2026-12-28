import "server-only";
import { CopyObjectCommand, GetObjectCommand, NoSuchKey, PutObjectCommand } from "@aws-sdk/client-s3";
import { cache } from "react";
import { adminMessages } from "./adminMessages";
import { bucket, s3 } from "./s3";
import { type SiteData, siteData, unpack } from "./siteData";

const { save: text } = adminMessages;

const draftKey = "content/site/draft.json";
const liveKey = "content/site/live.json";

export type DraftState = { data: SiteData; etag?: string; published: boolean; problem?: string };

export async function read(key: string) {
  if (!bucket) return undefined;
  try {
    const { Body, ETag } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    return { json: (await Body?.transformToString()) ?? "", etag: ETag };
  } catch (error) {
    if (error instanceof NoSuchKey) return undefined;
    throw error;
  }
}

// What visitors see. A failed read stops the build, and keeps the last good pages when only one is made again:
// showing the original texts instead of the published ones would be worse. Only next dev goes on without S3.
export const getSiteData = cache(async (): Promise<SiteData> => {
  try {
    const live = await read(liveKey);
    return live ? unpack(JSON.parse(live.json)) : siteData;
  } catch (error) {
    if (process.env.NODE_ENV !== "development") throw error;
    console.warn("The original site data is shown, S3 did not answer:", error instanceof Error ? error.name : error);
    return siteData;
  }
});

// What the admin edits
export const getDraft = cache(async (): Promise<DraftState> => {
  if (!bucket) return { data: siteData, published: true, problem: text.noBucket };
  try {
    const [draft, live] = await Promise.all([read(draftKey), read(liveKey)]);
    return {
      data: draft ? unpack(JSON.parse(draft.json)) : siteData,
      etag: draft?.etag,
      published: draft?.json === live?.json,
    };
  } catch (error) {
    console.error("The draft cannot be read", error);
    return { data: siteData, published: true, problem: text.noStore };
  }
});

// Every write names the version it started from. S3 refuses it when somebody saved a newer one since.
export const write = async (key: string, json: string, etag?: string) => {
  const { ETag } = await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: json,
      ContentType: "application/json",
      ...(etag ? { IfMatch: etag } : { IfNoneMatch: "*" }),
    }),
  );
  return ETag;
};
export const writeDraft = (json: string, etag?: string) => write(draftKey, json, etag);
export const copyDraftToLive = (etag: string) =>
  s3.send(
    new CopyObjectCommand({
      Bucket: bucket,
      Key: liveKey,
      CopySource: `${bucket}/${draftKey}`,
      CopySourceIfMatch: etag,
    }),
  );
