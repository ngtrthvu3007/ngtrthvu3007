export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export async function readSvgCode(file: string) {
  const response = await fetch(file);

  if (!response.ok) throw new Error(`${file}: ${response.status}`);

  return response.text();
}

// The clipboard gets the promise, not the result: Safari only allows a copy that starts inside the click
export function copySvgCode(file: string) {
  const code = new ClipboardItem({ "text/plain": readSvgCode(file) });

  return navigator.clipboard.write([code]);
}
