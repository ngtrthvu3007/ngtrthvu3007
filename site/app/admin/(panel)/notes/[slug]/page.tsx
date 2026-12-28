import { notFound } from "next/navigation";
import { NoteEditor } from "@/components/admin/NoteEditor";
import { emptySeo } from "@/constants/seo";
import { readNoteFiles } from "@/lib/notes";
import type { NoteData } from "@/types/note";
import { dayOf } from "@/utils/day";
import { statusOf } from "@/utils/note";

const newNote = (): NoteData => {
  const today = dayOf(new Date());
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
