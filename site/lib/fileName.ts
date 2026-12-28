import { patterns } from "@/constants/patterns";

export const fileName = (name: string, longest = 60) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(patterns.accent, "")
    .replaceAll("đ", "d")
    .replace(patterns.notInFileName, "-")
    .slice(0, longest)
    .replace(patterns.outerDashes, "");

// The address of a note, from its title: "What's new in Next.js" becomes whats-new-in-nextjs
export const slugOf = (title: string) => fileName(title.replace(patterns.notInSlug, ""), 100);
