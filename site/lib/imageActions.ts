"use server";
import { createHash } from "node:crypto";
import { parse } from "node:path";
import { adminMessages } from "@/constants/adminMessages";
import { largestImage } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import type { ImageType } from "@/types/image";
import type { Item } from "@/types/item";
import { imageTypeOf } from "@/utils/images";
import { slugOf } from "@/utils/slug";
import { isAdmin } from "./auth";
import { deleteMedia, writeMedia } from "./media";
import { readNoteFiles } from "./notes";
import { bucket } from "./s3";
import { getDraft, getSiteData } from "./siteStore";

const { images: text, save } = adminMessages;

const markLength = 8;

// The address changes with the picture, so browsers can keep it for a year and nothing is ever replaced
function makePath(fileName: string, bytes: Uint8Array, type: ImageType) {
  const year = new Date().getFullYear();
  const name = slugOf(parse(fileName).name) || "image";
  const mark = createHash("sha256").update(bytes).digest("hex").slice(0, markLength);

  return `/media/${year}/${name}-${mark}.${type}`;
}

export async function addImage(form: FormData): Promise<{ image?: Item; problem?: string }> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };

  const file = form.get("file");

  if (!(file instanceof File)) return { problem: text.wrongFile };
  if (file.size > largestImage) return { problem: text.tooLarge };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageTypeOf(bytes);

  if (!type) return { problem: text.wrongFile };

  const path = makePath(file.name, bytes, type);
  const image = await writeMedia(path, bytes, type);

  return { image };
}

export async function removeImage(path: string): Promise<{ problem?: string }> {
  if (!(await isAdmin())) return { problem: save.signedOut };

  const isUpload = typeof path === "string" && patterns.uploadedImage.test(path);

  if (!isUpload) return { problem: text.original };

  const draft = await getDraft();

  if (draft.problem) return { problem: draft.problem };

  // The site can still show a picture that the draft has already dropped
  const live = await getSiteData();
  const notes = await readNoteFiles();
  const everything = JSON.stringify([draft.data, live, Array.from(notes.values())]);

  if (everything.includes(path)) return { problem: text.stillUsed };

  await deleteMedia(path);

  return {};
}
