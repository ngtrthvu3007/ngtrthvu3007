import type { imageTypes } from "@/constants/images";

const startsWithBytes = (bytes: Uint8Array, text: string, from = 0) =>
  [...text].every((letter, index) => bytes[from + index] === letter.charCodeAt(0));

// Read from the file itself: a name or a browser can say anything
export function imageTypeOf(bytes: Uint8Array): keyof typeof imageTypes | undefined {
  if (startsWithBytes(bytes, "\xff\xd8\xff")) return "jpg";
  if (startsWithBytes(bytes, "\x89PNG\r\n\x1a\n")) return "png";
  if (startsWithBytes(bytes, "RIFF") && startsWithBytes(bytes, "WEBP", 8)) return "webp";
  return undefined;
}
