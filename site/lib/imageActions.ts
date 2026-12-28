"use server";
import { createHash } from "node:crypto";
import { adminMessages } from "@/constants/adminMessages";
import { largestImage } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import { isAdmin } from "./auth";
import { readNoteFiles } from "@/lib/notes";
import { getDraft, getSiteData } from "@/lib/siteStore";
import type { Item } from "@/types/item";
import { deleteMedia, writeMedia } from "./media";
import { fileName } from "@/utils/fileName";
import { bucket } from "./s3";
import { imageTypeOf } from "@/utils/imageFile";

const { images: text, save } = adminMessages;

const cleanName = (name: string) => fileName(name.replace(patterns.ending, "")) || "image";

export async function addImage(form: FormData): Promise<{ image?: Item; problem?: string }> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };
  const file = form.get("file");
  if (!(file instanceof File)) return { problem: text.wrongFile };
  if (file.size > largestImage) return { problem: text.tooLarge };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageTypeOf(bytes);
  if (!type) return { problem: text.wrongFile };
  // The address changes with the picture, so browsers can keep it for a year and nothing is ever replaced
  const mark = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  const path = `/media/${new Date().getFullYear()}/${cleanName(file.name)}-${mark}.${type}`;
  try {
    return { image: await writeMedia(path, bytes, type) };
  } catch (error) {
    console.error("Uploading failed", error);
    return { problem: text.failed };
  }
}

export async function removeImage(path: string): Promise<{ problem?: string }> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (typeof path !== "string" || !patterns.uploadedImage.test(path)) return { problem: text.original };
  try {
    const draft = await getDraft();
    if (draft.problem) return { problem: draft.problem };
    // The site can still show a picture that the draft has already dropped
    if (JSON.stringify([draft.data, await getSiteData(), [...(await readNoteFiles()).values()]]).includes(path))
      return { problem: text.stillUsed };
    await deleteMedia(path);
    return {};
  } catch (error) {
    console.error("Deleting failed", error);
    return { problem: text.failed };
  }
}
