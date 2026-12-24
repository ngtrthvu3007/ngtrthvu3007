import type { MetadataRoute } from "next";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { readProjects } from "@/lib/projects";
import { notePath, projectPath } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [notes, projects] = await Promise.all([readNotes(), readProjects()]);
  return [
    ...["/", site.writing, ...projects.map(({ name }) => projectPath(name))].map((path) => ({ url: site.url + path })),
    ...notes.map(({ slug, updated }) => ({ url: site.url + notePath(slug), lastModified: updated })),
  ];
}
