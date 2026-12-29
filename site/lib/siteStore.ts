import "server-only";
import { CopyObjectCommand, GetObjectCommand, NoSuchKey, PutObjectCommand } from "@aws-sdk/client-s3";
import { cache } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { siteData } from "@/constants/siteData";
import type { DraftState, SiteData } from "@/types/site";
import { fromSavedSite } from "@/utils/siteData";
import { bucket, ignoreInDev, s3 } from "./s3";

const { save: text } = adminMessages;

const draftKey = "content/site/draft.json";
const liveKey = "content/site/live.json";

type SavedFile = { json: string; etag?: string };

export async function readJson(key: string): Promise<SavedFile | undefined> {
  if (!bucket) return undefined;

  try {
    const { Body, ETag } = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const json = await Body?.transformToString();

    return { json: json ?? "", etag: ETag };
  } catch (error) {
    if (error instanceof NoSuchKey) return undefined;

    throw error;
  }
}

function parseSite(file?: SavedFile): SiteData {
  return file ? fromSavedSite(JSON.parse(file.json)) : siteData;
}

// What visitors see. A failed read stops the build, and keeps the last good pages when only one is made again:
// showing the original texts instead of the published ones would be worse.
export const getSiteData = cache(async (): Promise<SiteData> => {
  try {
    const live = await readJson(liveKey);

    return parseSite(live);
  } catch (error) {
    ignoreInDev("The original site data is shown, S3 did not answer:", error);

    return siteData;
  }
});

// What the admin edits
export const getDraft = cache(async (): Promise<DraftState> => {
  if (!bucket) return { data: siteData, published: true, problem: text.noBucket };

  try {
    const [draft, live] = await Promise.all([readJson(draftKey), readJson(liveKey)]);

    return {
      data: parseSite(draft),
      etag: draft?.etag,
      published: draft?.json === live?.json,
    };
  } catch (error) {
    console.error("The draft cannot be read", error);

    return { data: siteData, published: true, problem: text.noStore };
  }
});

// Every write names the version it started from. S3 refuses it when somebody saved a newer one since.
export async function writeJson(key: string, json: string, etag?: string) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: json,
    ContentType: "application/json",
    IfMatch: etag || undefined,
    // Nothing may be there yet
    IfNoneMatch: etag ? undefined : "*",
  });
  const { ETag } = await s3.send(command);

  return ETag;
}

export function writeDraft(json: string, etag?: string) {
  return writeJson(draftKey, json, etag);
}

export function copyDraftToLive(etag: string) {
  const command = new CopyObjectCommand({
    Bucket: bucket,
    Key: liveKey,
    CopySource: `${bucket}/${draftKey}`,
    CopySourceIfMatch: etag,
  });

  return s3.send(command);
}
