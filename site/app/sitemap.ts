import type { MetadataRoute } from "next";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { shown } from "@/utils/items";
import { notePath, projectPath } from "@/utils/paths";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const notes = await readNotes();
  const { seo, projects } = await getSiteData();
  const pages: { path: string; updated?: string }[] = [
    ...["/", site.writing, ...shown(projects).filter((project) => project.seo.visible).map(({ name }) => projectPath(name))].map((path) => ({ path })),
    ...notes.filter((note) => note.seo.visible).map(({ slug, updated }) => ({ path: notePath(slug), updated })),
  ];
  return pages
    .filter(({ path }) => seo.pages[path]?.visible !== false)
    .map(({ path, updated }) => ({ url: site.url + path, lastModified: updated }));
}
