import type { DrawnFile } from "@/types/image";

// Runs in the browser only

export async function loadPicture(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return picture;
}

export async function pictureSize(src: string) {
  const { naturalWidth, naturalHeight } = await loadPicture(src);
  return { width: naturalWidth, height: naturalHeight };
}

export function drawPicture(picture: CanvasImageSource, { width, height, type, quality }: DrawnFile) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob"))), type, quality),
  );
}
