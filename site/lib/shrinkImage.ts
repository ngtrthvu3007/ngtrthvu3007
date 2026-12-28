import { widestImage } from "./imageFile";

// A JPG is always drawn again: photos from a phone say where they were taken
export async function shrinkImage(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  if (picture.width <= widestImage && file.type !== "image/jpeg") return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(picture.width, widestImage);
  canvas.height = Math.round((picture.height * canvas.width) / picture.width);
  canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(file.name))), file.type, 0.9),
  );
}
