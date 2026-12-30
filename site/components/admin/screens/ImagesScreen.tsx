"use client";
import { adminMessages } from "@/constants/adminMessages";
import { imagePlaces } from "@/utils/images";
import { liveNotes } from "@/utils/note";
import { AdminScreen } from "../AdminScreen";
import { useDraft } from "../DraftProvider";
import { ImageStore } from "../ImageStore";
import { useNotes, WithNoteTexts } from "../NotesProvider";

const { images: text } = adminMessages;

export function ImagesScreen() {
  const { parts } = useDraft();
  const { notes } = useNotes();

  // A note can show a picture in its text
  return (
    <AdminScreen title={text.title} lead={text.lead}>
      <WithNoteTexts>
        <ImageStore places={imagePlaces(liveNotes(notes), parts)} />
      </WithNoteTexts>
    </AdminScreen>
  );
}
