import { patterns } from "@/constants/patterns";

export function toKebabCase(name: string) {
  return name.replace(patterns.capital, (letter) => `-${letter.toLowerCase()}`);
}

export function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

// Puts the values in their {places}. A place without a value stays as it is.
export function fillText(text: string, values: Record<string, string | number>) {
  return text.replace(patterns.placeholder, (place, key) => String(values[key] ?? place));
}

export function splitText(text: string, separator: string | RegExp) {
  return text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function matchesQuery(query: string, texts: (string | undefined)[]) {
  const wanted = query.trim().toLowerCase();

  return texts.some((text) => text?.toLowerCase().includes(wanted));
}

// Words over as many lines as they need. What does not fit ends in dots.
export function wrapText(text: string, longest: number, mostLines: number): string[] {
  const lines = text.split(" ").reduce<string[]>((done, word) => {
    const last = done.at(-1);
    const joined = last === undefined ? word : `${last} ${word}`;

    return last !== undefined && joined.length > longest ? done.concat(word) : done.slice(0, -1).concat(joined);
  }, []);
  const fitting = lines.map((line) => (line.length > longest ? `${line.slice(0, longest - 1)}…` : line));

  if (fitting.length <= mostLines) return fitting;

  const cut = fitting[mostLines - 1] ?? "";

  return fitting.slice(0, mostLines - 1).concat(`${cut.slice(0, longest - 1)}…`);
}
