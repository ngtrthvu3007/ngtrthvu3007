import { readNotes } from "@/lib/notes";
import { getReleases } from "@/lib/releases";
import type { Page, SiteData } from "@/types/site";
import { withoutHidden } from "@/utils/items";
import { visibleBlocks } from "@/utils/layout";
import { toPlainNote } from "@/utils/note";
import { PageRows } from "./PageRows";

type SitePageProps = { page: Page; data: SiteData };

export async function SitePage({ page, data }: SitePageProps) {
  const blocks = visibleBlocks(page.rows);
  const announcements = blocks.find(({ kind }) => kind === "announcements");
  const count = Number(announcements?.values.count) || 0;

  // GitHub is only asked when the page shows a version
  const needsReleases = blocks.some(({ kind }) => kind === "announcements" || kind === "projects");
  const releases = needsReleases ? await getReleases(withoutHidden(data.projects), count) : [];

  const savedNotes = await readNotes();
  const notes = savedNotes.map(toPlainNote);

  return <PageRows page={page} content={{ ...data, releases, notes }} />;
}
