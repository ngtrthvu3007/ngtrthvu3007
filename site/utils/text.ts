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
