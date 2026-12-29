import type { MetadataRoute } from "next";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { withoutHidden } from "@/utils/items";
import { notePath, pagePath, projectPath } from "@/utils/page";

type Address = { path: string; updated?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const notes = await readNotes();
  const { seo, projects, pages } = await getSiteData();

  // The SEO of a project and of a note is saved in it, the one of a page in the SEO data
  const seenProjects = withoutHidden(projects).filter((project) => project.seo.visible);
  const seenNotes = notes.filter((note) => note.seo.visible);

  const ofPages: Address[] = withoutHidden(pages).map(({ id }) => ({ path: pagePath(id) }));
  const ofProjects: Address[] = seenProjects.map(({ name }) => ({ path: projectPath(name) }));
  const ofNotes: Address[] = seenNotes.map(({ slug, updated }) => ({ path: notePath(slug), updated }));

  const addresses = [ofPages, ofProjects, ofNotes].flat();
  const seen = addresses.filter(({ path }) => seo.pages[path]?.visible !== false);

  return seen.map(({ path, updated }) => ({
    url: site.url + path,
    lastModified: updated,
  }));
}
