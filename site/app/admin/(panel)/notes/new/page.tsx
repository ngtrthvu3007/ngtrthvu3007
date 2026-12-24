import { NoteEditor } from "@/components/admin/NoteEditor";
import { requireAdmin } from "@/lib/auth";
import { readAllNotes } from "@/lib/notes";
import "@/app/(site)/writing/prose.css";

export default async function NewNotePage() {
  await requireAdmin();
  const notes = await readAllNotes();

  return <NoteEditor others={notes.map(({ slug, title }) => ({ slug, title }))} />;
}
