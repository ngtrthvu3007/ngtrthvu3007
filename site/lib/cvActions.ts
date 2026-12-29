"use server";
import { adminMessages } from "@/constants/adminMessages";
import { largestImage } from "@/constants/images";
import { isAdmin } from "./auth";
import { writeCv } from "./cv";
import { bucket } from "./s3";

const { cv: text, save } = adminMessages;

// Every PDF starts with this
const signature = "%PDF-";

export async function uploadCv(form: FormData): Promise<{ problem?: string }> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };

  const file = form.get("file");

  if (!(file instanceof File)) return { problem: text.wrongFile };
  if (file.size > largestImage) return { problem: text.tooLarge };

  const start = await file.slice(0, signature.length).text();

  if (start !== signature) return { problem: text.wrongFile };

  const bytes = new Uint8Array(await file.arrayBuffer());
  await writeCv(bytes);

  return {};
}
