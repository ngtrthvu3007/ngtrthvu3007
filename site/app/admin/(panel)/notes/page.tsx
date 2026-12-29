import { AdminScreen } from "@/components/admin/AdminScreen";
import { NoteTable } from "@/components/admin/NoteTable";
import { WritingSettings } from "@/components/admin/WritingSettings";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { site } from "@/constants/site";
import { requireAdmin } from "@/lib/auth";
import { readNoteFiles } from "@/lib/notes";
import type { SavedNote } from "@/types/note";
import { noteStatus, toPlainNote } from "@/utils/note";

const { notes: text } = adminMessages;

function toRow([slug, file]: [string, SavedNote]) {
  const note = file.draft ?? file.live;

  // Nothing is left of a deleted note
  if (!note) return undefined;

  return {
    ...toPlainNote({ ...note, slug }),
    status: noteStatus(file),
    etag: file.etag,
  };
}

export default async function NotesScreen() {
  await requireAdmin();

  const files = await readNoteFiles();
  const rows = Array.from(files, toRow).filter((row) => row !== undefined);

  return (
    <AdminScreen
      title={text.title}
      lead={text.lead}
      siteHref={site.writing}
      add={{ label: text.add, href: `${adminPath}notes/new/` }}
      saves>
      <NoteTable rows={rows} />
      <WritingSettings />
    </AdminScreen>
  );
}
