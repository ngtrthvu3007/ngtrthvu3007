export const widestImage = 2200;
// Below the 4 MB that next.config.ts lets an action receive
export const largestImage = 3.5e6;
export const imageTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

const starts = (bytes: Uint8Array, text: string, from = 0) =>
  [...text].every((letter, index) => bytes[from + index] === letter.charCodeAt(0));

// Read from the file itself: a name or a browser can say anything
export function imageTypeOf(bytes: Uint8Array): keyof typeof imageTypes | undefined {
  if (starts(bytes, "\xff\xd8\xff")) return "jpg";
  if (starts(bytes, "\x89PNG\r\n\x1a\n")) return "png";
  if (starts(bytes, "RIFF") && starts(bytes, "WEBP", 8)) return "webp";
  return undefined;
}
