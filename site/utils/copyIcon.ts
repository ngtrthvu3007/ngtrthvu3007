import { drawPicture, loadPicture } from "./picture";

const longestSide = 512;

// The clipboard gets the promise, not the result: Safari only allows a copy that starts inside the click
const write = (type: string, content: Promise<string | Blob>) =>
  navigator.clipboard.write([new ClipboardItem({ [type]: content })]);

export async function readSvgCode(file: string) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.text();
}

async function asPicture(file: string) {
  const picture = await loadPicture(file);
  const { naturalWidth, naturalHeight } = picture;
  const scale = longestSide / Math.max(naturalWidth, naturalHeight);

  return drawPicture(picture, { width: naturalWidth * scale, height: naturalHeight * scale, type: "image/png" });
}

export const copySvgCode = (file: string) => write("text/plain", readSvgCode(file));

export const copyPicture = (file: string) => write("image/png", asPicture(file));
