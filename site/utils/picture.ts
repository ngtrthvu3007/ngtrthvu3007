import { FastColor } from "@ant-design/fast-color";
import { widestImage } from "@/constants/images";
import { patterns } from "@/constants/patterns";

// Runs in the browser only

async function loadPicture(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();

  return picture;
}

export async function pictureSize(src: string) {
  const { naturalWidth, naturalHeight } = await loadPicture(src);

  return { width: naturalWidth, height: naturalHeight };
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  return canvas;
}

type DrawnFile = { width: number; height: number; type: string; quality: number };

function drawPicture(picture: CanvasImageSource, { width, height, type, quality }: DrawnFile) {
  const canvas = makeCanvas(width, height);
  canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The picture could not be drawn"));
      },
      type,
      quality,
    );
  });
}

// Big enough to see the colours of an icon
const side = 32;
const valuesPerPixel = 4;
const halfClear = 128;
// Under this, a colour has less than 2:1 on the dark admin
const darkest = 0.06;

function readPixels(picture: CanvasImageSource) {
  const context = makeCanvas(side, side).getContext("2d");

  if (!context) return [];

  context.drawImage(picture, 0, 0, side, side);

  const { data } = context.getImageData(0, 0, side, side);

  return Array.from({ length: side * side }, (_, index) => {
    const start = index * valuesPerPixel;
    const [r = 0, g = 0, b = 0, alpha = 0] = data.subarray(start, start + valuesPerPixel);

    return { r, g, b, alpha };
  });
}

// An icon is dark when a third of what it draws is. The clear parts around it do not count.
export function isDarkIcon(picture: CanvasImageSource) {
  const drawn = readPixels(picture).filter(({ alpha }) => alpha >= halfClear);
  const dark = drawn.filter(({ r, g, b }) => new FastColor({ r, g, b }).getLuminance() < darkest);

  return dark.length > drawn.length / 3;
}

const quality = 0.9;

// Photos from a phone say where they were taken. A JPG nearly always has such a part.
export async function hasHiddenInfo(file: Blob) {
  if (file.type === "image/jpeg") return true;

  const bytes = await file.arrayBuffer();
  const text = new TextDecoder("latin1").decode(bytes);

  return patterns.hiddenInfo.test(text);
}

// Drawing a picture again keeps only what can be seen.
// ponytail: a moving WebP with hidden info becomes a still one. Cut the parts out of the file if that is ever needed.
export async function shrinkImage(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);

  // Drawn again, it would stop moving
  if (file.type === "image/gif") return file;

  const fits = picture.width <= widestImage;

  if (fits && !(await hasHiddenInfo(file))) return file;

  const width = Math.min(picture.width, widestImage);
  const height = Math.round((picture.height * width) / picture.width);

  return drawPicture(picture, { width, height, type: file.type, quality });
}
