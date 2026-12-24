import type { MetadataRoute } from "next";
import { site } from "@/constants/site";
import { projects } from "@/lib/content";
import { readNotes } from "@/lib/notes";
import { notePath, projectPath } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const notes = await readNotes();
  return [
    ...["/", site.writing, ...projects.map(({ name }) => projectPath(name))].map((path) => ({ url: site.url + path })),
    ...notes.map(({ slug, updated }) => ({ url: site.url + notePath(slug), lastModified: updated })),
  ];
}
