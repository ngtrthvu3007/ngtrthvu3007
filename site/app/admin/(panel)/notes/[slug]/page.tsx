import { notFound } from "next/navigation";
import { NoteEditor } from "@/components/admin/NoteEditor";
import { requireAdmin } from "@/lib/auth";
import { hasNoteFile, readAllNotes } from "@/lib/notes";
import "@/app/(site)/writing/prose.css";

type EditNotePageProps = { params: Promise<{ slug: string }> };

export default async function EditNotePage({ params }: EditNotePageProps) {
  await requireAdmin();
  const { slug: address } = await params;
  const notes = await readAllNotes();
  const note = notes.find(({ slug }) => slug === address) ?? notFound();
  const others = notes.filter(({ slug }) => slug !== address).map(({ slug, title }) => ({ slug, title }));

  return <NoteEditor note={note} canDelete={!(await hasNoteFile(address))} others={others} />;
}
