import type { MetadataRoute } from "next";
import { site } from "@/constants/site";
import { projects } from "@/lib/content";
import { readNotes } from "@/lib/notes";
import { notePath, projectPath } from "@/lib/site";
import { getSiteData } from "@/lib/siteStore";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const notes = await readNotes();
  const { seo } = await getSiteData();
  const pages: { path: string; updated?: string }[] = [
    ...["/", site.writing, ...projects.map(({ name }) => projectPath(name))].map((path) => ({ path })),
    ...notes.filter((note) => note.seo.visible).map(({ slug, updated }) => ({ path: notePath(slug), updated })),
  ];
  return pages
    .filter(({ path }) => seo.pages[path]?.visible !== false)
    .map(({ path, updated }) => ({ url: site.url + path, lastModified: updated }));
}
