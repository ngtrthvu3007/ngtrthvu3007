import { NoteTable } from "@/components/admin/NoteTable";
import { requireAdmin } from "@/lib/auth";
import { readAllNotes } from "@/lib/notes";

export default async function NotesPage() {
  await requireAdmin();
  const notes = await readAllNotes();

  return (
    <NoteTable
      notes={notes.map(({ slug, title, status, tags, date, updated }) => ({
        slug,
        title,
        status,
        tags,
        date,
        updated,
      }))}
    />
  );
}
