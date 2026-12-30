"use server";
import { revalidatePath } from "next/cache";
import { adminMessages } from "@/constants/adminMessages";
import type { NoteData, NoteFile, NoteOrigin, NoteResult } from "@/types/note";
import { canPublish, isNoteData } from "@/utils/check";
import { countMinutes, today } from "@/utils/note";
import { unpack } from "@/utils/pack";
import { slugOf } from "@/utils/slug";
import { isAdmin } from "./auth";
import { readNoteFiles, writeNote } from "./notes";
import { bucket } from "./s3";
import { findSaveProblem } from "./saveProblem";

const { notes: text, save } = adminMessages;

// The address notes/new/ is the screen for a new note
const takenSlug = "new";

function refreshSite() {
  revalidatePath("/", "layout");
}

function hasSameText(one: NoteData, other: NoteData) {
  return one.title === other.title && one.summary === other.summary && one.body === other.body;
}

function findMinutes(note: NoteData, live?: NoteData) {
  return live?.body === note.body ? live.minutes : countMinutes(note.body);
}

// The day that visitors see. Only a new text changes it.
function findUpdated(note: NoteData, live?: NoteData) {
  if (!live) return note.date;

  return hasSameText(live, note) ? live.updated : today();
}

export async function saveNote(
  slug: string,
  packedNote: string,
  from: NoteOrigin,
  publish: boolean,
): Promise<NoteResult> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };

  const note = unpack(packedNote);

  if (!isNoteData(note)) return { problem: save.broken };

  const hasAddress = slug !== "" && slug === slugOf(slug);

  if (!note.title.trim() || !hasAddress) return { problem: text.noTitle };
  if (publish && !canPublish(note)) return { problem: text.unfinished };

  try {
    const files = await readNoteFiles();
    const live = files.get(from.slug ?? slug)?.live;
    const there = files.get(slug);

    const isMoved = slug !== from.slug;
    const isTaken = slug === takenSlug || there?.draft || there?.live;

    if (isMoved && isTaken) return { problem: text.taken };
    if (isMoved && from.slug && live) return { problem: text.fixed };

    const next: NoteData = {
      ...note,
      minutes: findMinutes(note, live),
      updated: findUpdated(note, live),
    };
    const file: NoteFile = publish ? { live: next } : { draft: next, live };
    const etag = await writeNote(slug, file, isMoved ? there?.etag : from.etag);

    // The old address stays behind as an empty file
    if (isMoved && from.slug) await writeNote(from.slug, {}, from.etag);
    if (publish) refreshSite();

    return { etag, file };
  } catch (error) {
    return { problem: findSaveProblem(error) };
  }
}

// Taking a note off the site keeps it as a draft. S3 keeps the old versions of a deleted one.
export async function withdrawNote(slug: string, etag: string | undefined, remove: boolean): Promise<NoteResult> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };

  try {
    const files = await readNoteFiles();
    const file = files.get(slug);

    if (!file) return { problem: save.conflict };

    const next: NoteFile = remove ? {} : { draft: file.draft ?? file.live };

    const newEtag = await writeNote(slug, next, etag);
    refreshSite();

    return { etag: newEtag, file: next };
  } catch (error) {
    return { problem: findSaveProblem(error) };
  }
}
