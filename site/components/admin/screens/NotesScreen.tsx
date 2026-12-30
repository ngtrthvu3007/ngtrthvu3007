"use client";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { site } from "@/constants/site";
import type { NamedNote } from "@/types/note";
import { noteStatus, toPlainNote } from "@/utils/note";
import { AdminScreen } from "../AdminScreen";
import { useNotes } from "../NotesProvider";
import { NoteTable } from "../NoteTable";
import { WritingSettings } from "../WritingSettings";

const { notes: text } = adminMessages;

function toRow([slug, file]: NamedNote) {
  const note = file.draft ?? file.live;

  // Nothing is left of a deleted note
  if (!note) return undefined;

  return {
    ...toPlainNote({ ...note, slug }),
    status: noteStatus(file),
    etag: file.etag,
  };
}

export function NotesScreen() {
  const { notes } = useNotes();
  const rows = Array.from(notes, toRow).filter((row) => row !== undefined);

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
