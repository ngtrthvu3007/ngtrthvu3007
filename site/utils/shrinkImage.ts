import { widestImage } from "@/constants/images";
import { drawPicture } from "./picture";

// A JPG is always drawn again: photos from a phone say where they were taken
export async function shrinkImage(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  if (picture.width <= widestImage && file.type !== "image/jpeg") return file;
  const width = Math.min(picture.width, widestImage);
  const height = Math.round((picture.height * width) / picture.width);
  return drawPicture(picture, { width, height, type: file.type, quality: 0.9 });
}
