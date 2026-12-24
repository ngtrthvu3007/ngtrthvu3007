import { patterns } from "@/constants/patterns";

export const maxSlugLength = 100;

export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(patterns.accent, "")
    .toLowerCase()
    .replaceAll("đ", "d")
    .replace(patterns.notSlug, "-")
    .slice(0, maxSlugLength)
    .replace(patterns.edgeHyphen, "");
