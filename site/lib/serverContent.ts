import "server-only";
import { toPlainNote } from "@/utils/note";
import { readNotes } from "./notes";
import { getReleases } from "./releases";
import { getDraft } from "./siteStore";

const mostReleases = 20;

// What the admin draws in blocks and previews, but does not edit there
export async function readServerContent() {
  const { data } = await getDraft();
  const releases = await getReleases(data.projects, mostReleases);
  const notes = await readNotes();

  return { releases, notes: notes.map(toPlainNote) };
}
