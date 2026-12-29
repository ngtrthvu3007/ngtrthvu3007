import { notFound } from "next/navigation";
import { NoteEditor } from "@/components/admin/NoteEditor";
import { emptySeo } from "@/constants/seo";
import { requireAdmin } from "@/lib/auth";
import { readNoteFiles } from "@/lib/notes";
import type { NoteData, SavedNote } from "@/types/note";
import { noteStatus, today } from "@/utils/note";

function newNote(): NoteData {
  return {
    title: "",
    summary: "",
    date: today(),
    updated: today(),
    minutes: 1,
    tags: [],
    related: [],
    body: "",
    seo: emptySeo,
  };
}

function toOption([slug, { draft, live }]: [string, SavedNote]) {
  const note = draft ?? live;

  return note && { value: slug, label: note.title };
}

export default async function NoteScreen({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();

  const { slug } = await params;
  const files = await readNoteFiles();
  const options = Array.from(files, toOption).filter((option) => option !== undefined);
  const others = options.filter(({ value }) => value !== slug);

  if (slug === "new") {
    return <NoteEditor key={slug} note={newNote()} status="draft" others={others} />;
  }

  const file = files.get(slug);
  const note = file?.draft ?? file?.live;

  if (!file || !note) notFound();

  return (
    <NoteEditor key={slug} slug={slug} etag={file.etag} note={note} status={noteStatus(file)} others={others} />
  );
}
