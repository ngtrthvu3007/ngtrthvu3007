"use client";
import { notFound } from "next/navigation";
import { emptySeo } from "@/constants/seo";
import type { NamedNote, NoteData } from "@/types/note";
import { noteStatus, today } from "@/utils/note";
import { NoteEditor } from "../NoteEditor";
import { useNotes, WithNoteTexts } from "../NotesProvider";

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

function toOption([slug, { draft, live }]: NamedNote) {
  const note = draft ?? live;

  return note && { value: slug, label: note.title };
}

export function NoteScreen({ slug }: { slug: string }) {
  const { notes } = useNotes();

  const options = Array.from(notes, toOption).filter((option) => option !== undefined);
  const others = options.filter(({ value }) => value !== slug);

  if (slug === "new") {
    return <NoteEditor note={newNote()} status="draft" others={others} />;
  }

  const file = notes.get(slug);
  const note = file?.draft ?? file?.live;

  if (!file || !note) notFound();

  return (
    <WithNoteTexts>
      <NoteEditor slug={slug} etag={file.etag} note={note} status={noteStatus(file)} others={others} />
    </WithNoteTexts>
  );
}
