import { notFound } from "next/navigation";
import { NoteEditor } from "@/components/admin/NoteEditor";
import { type NoteData, statusOf } from "@/lib/noteData";
import { readNoteFiles } from "@/lib/notes";
import { emptySeo } from "@/lib/seo";

const newNote = (): NoteData => {
  const today = new Date().toISOString().slice(0, 10);
  return { title: "", summary: "", date: today, updated: today, minutes: 1, tags: [], related: [], body: "", seo: emptySeo };
};

export default async function NoteScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const files = await readNoteFiles();
  const others = [...files].flatMap(([value, { draft, live }]) => {
    const note = draft ?? live;
    return note && value !== slug ? [{ value, label: note.title }] : [];
  });
  if (slug === "new") return <NoteEditor key={slug} note={newNote()} status="draft" others={others} />;

  const file = files.get(slug);
  const note = file?.draft ?? file?.live;
  if (!file || !note) notFound();
  return (
    <NoteEditor key={slug} slug={slug} etag={file.etag} note={note} status={statusOf(file)} others={others} />
  );
}
