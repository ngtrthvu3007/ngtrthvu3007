import "server-only";
import { live } from "@/constants/site";
import type { AdminStart } from "@/types/admin";
import type { NamedNote, NoteData } from "@/types/note";
import { findCvDay } from "./cv";
import { readImages } from "./images";
import { readNoteFiles } from "./notes";
import { getReleases } from "./releases";
import { getDraft } from "./siteStore";
import { readStats } from "./stats";

function withoutBody(note?: NoteData) {
  return note && { ...note, body: "" };
}

async function readNoteList(): Promise<NamedNote[]> {
  return Array.from(await readNoteFiles());
}

async function readStart(): Promise<AdminStart> {
  const [draft, items, notes, cvDay] = await Promise.all([getDraft(), readImages(), readNoteList(), findCvDay()]);

  const images = { ...draft.data.master.images, items };
  const master = { ...draft.data.master, images };

  const shortNotes = notes.map(([slug, file]): NamedNote => {
    const short = { ...file, draft: withoutBody(file.draft), live: withoutBody(file.live) };

    return [slug, short];
  });

  return { ...draft, data: { ...draft.data, master }, notes: shortNotes, cvDay, live };
}

async function readReleases() {
  const { data } = await getDraft();

  return getReleases(data.projects);
}

// The parts that the admin asks for, by the last word of their address
export const adminParts = new Map<string, () => Promise<unknown>>([
  ["start", readStart],
  ["notes", readNoteList],
  ["releases", readReleases],
  ["stats", readStats],
]);
