import { AdminScreen } from "@/components/admin/AdminScreen";
import { NoteTable } from "@/components/admin/NoteTable";
import { WritingSettings } from "@/components/admin/WritingSettings";
import { adminMessages } from "@/constants/adminMessages";
import { site } from "@/constants/site";
import { readNoteFiles } from "@/lib/notes";
import { plainNote, statusOf } from "@/utils/note";

const { notes: text } = adminMessages;

export default async function NotesScreen() {
  const files = await readNoteFiles();
  const rows = [...files].flatMap(([slug, { etag, ...file }]) => {
    const note = file.draft ?? file.live;
    return note ? [{ ...plainNote({ ...note, slug }), status: statusOf(file), etag }] : [];
  });

  return (
    <AdminScreen
      title={text.title}
      lead={text.lead}
      siteHref={site.writing}
      add={{ label: text.add, href: "/admin/notes/new/" }}
      saves>
      <NoteTable rows={rows} />
      <WritingSettings />
    </AdminScreen>
  );
}
