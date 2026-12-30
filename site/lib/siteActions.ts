"use server";
import { revalidatePath } from "next/cache";
import { adminMessages } from "@/constants/adminMessages";
import type { SaveResult } from "@/types/site";
import { hasRequired, isSavedSite } from "@/utils/check";
import { unpack } from "@/utils/pack";
import { isAdmin } from "./auth";
import { findSaveProblem } from "./saveProblem";
import { copyDraftToLive, writeDraft } from "./siteStore";

const { save: text } = adminMessages;

export async function saveDraft(packedSite: string, etag?: string): Promise<SaveResult> {
  if (!(await isAdmin())) return { problem: text.signedOut };

  const site = unpack(packedSite);

  if (!isSavedSite(site)) return { problem: text.broken };
  if (!hasRequired(site)) return { problem: text.required };

  try {
    const newEtag = await writeDraft(JSON.stringify(site), etag);

    return { etag: newEtag };
  } catch (error) {
    return { problem: findSaveProblem(error) };
  }
}

export async function publishDraft(etag: string): Promise<SaveResult> {
  if (!(await isAdmin())) return { problem: text.signedOut };

  try {
    await copyDraftToLive(etag);
  } catch (error) {
    return { problem: findSaveProblem(error) };
  }

  revalidatePath("/", "layout");

  return { etag };
}
