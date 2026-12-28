"use server";
import { revalidatePath } from "next/cache";
import { adminMessages } from "./adminMessages";
import { isAdmin } from "./auth";
import { problemOf } from "./saveProblem";
import { hasRequired, isSavedSite } from "./siteCheck";
import { copyDraftToLive, writeDraft } from "./siteStore";

const { save: text } = adminMessages;

type Result = { etag?: string; problem?: string };

export async function saveDraft(site: unknown, etag?: string): Promise<Result> {
  if (!(await isAdmin())) return { problem: text.signedOut };
  if (!isSavedSite(site)) return { problem: text.broken };
  if (!hasRequired(site)) return { problem: text.required };
  try {
    return { etag: await writeDraft(JSON.stringify(site), etag) };
  } catch (error) {
    return { problem: problemOf(error) };
  }
}

export async function publishDraft(etag: string): Promise<Result> {
  if (!(await isAdmin())) return { problem: text.signedOut };
  try {
    await copyDraftToLive(etag);
  } catch (error) {
    return { problem: problemOf(error) };
  }
  revalidatePath("/", "layout");
  return { etag };
}
