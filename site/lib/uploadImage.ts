import { adminMessages } from "@/constants/adminMessages";
import { addImage } from "./imageActions";
import { largestImage } from "@/constants/images";
import { shrinkImage } from "@/utils/shrinkImage";

const { images: text } = adminMessages;

export async function uploadImage(file: File): ReturnType<typeof addImage> {
  const picture = await shrinkImage(file).catch(() => undefined);
  if (!picture) return { problem: text.wrongFile };
  if (picture.size > largestImage) return { problem: text.tooLarge };
  const form = new FormData();
  form.set("file", picture, file.name);
  return addImage(form).catch(() => ({ problem: text.failed }));
}
