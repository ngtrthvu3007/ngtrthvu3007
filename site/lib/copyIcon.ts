const longestSide = 512;

// The clipboard gets the promise, not the result: Safari only allows a copy that starts inside the click
const write = (type: string, content: Promise<Blob>) =>
  navigator.clipboard.write([new ClipboardItem({ [type]: content })]);

export async function readSvgCode(file: string) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.text();
}

async function asPicture(file: string) {
  const image = new Image();
  image.src = file;
  await image.decode();
  const scale = longestSide / Math.max(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth * scale;
  canvas.height = image.naturalHeight * scale;
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(file))), "image/png"),
  );
}

export const copySvgCode = (file: string) =>
  write(
    "text/plain",
    readSvgCode(file).then((code) => new Blob([code], { type: "text/plain" })),
  );
export const copyPicture = (file: string) => write("image/png", asPicture(file));
