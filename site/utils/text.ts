import { patterns } from "@/constants/patterns";

export const kebab = (name: string) => name.replace(patterns.capital, (letter) => `-${letter.toLowerCase()}`);

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(patterns.placeholder, (whole, key) => String(values[key] ?? whole));

export const partsOf = (text: string, separator: string | RegExp) =>
  text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

export const matches = (query: string, parts: (string | undefined)[]) => {
  const wanted = query.trim().toLowerCase();
  return parts.some((part) => part?.toLowerCase().includes(wanted));
};
