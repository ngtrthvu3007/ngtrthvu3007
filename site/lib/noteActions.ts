"use server";
import { revalidatePath } from "next/cache";
import { adminMessages } from "@/constants/adminMessages";
import type { NoteData, NoteFile, NoteOrigin } from "@/types/note";
import type { SaveResult } from "@/types/site";
import { dayOf } from "@/utils/day";
import { slugOf } from "@/utils/fileName";
import { countMinutes } from "@/utils/note";
import { canPublish, isNoteData } from "@/utils/noteCheck";
import { isAdmin } from "./auth";
import { readNoteFiles, writeNote } from "./notes";
import { bucket } from "./s3";
import { problemOf } from "./saveProblem";

const { notes: text, save } = adminMessages;

const refresh = () => revalidatePath("/", "layout");
const textOf = ({ title, summary, body }: NoteData) => JSON.stringify([title, summary, body]);

export async function saveNote(slug: string, note: unknown, from: NoteOrigin, publish: boolean): Promise<SaveResult> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };
  if (!isNoteData(note)) return { problem: save.broken };
  if (!note.title.trim() || !slug || slug !== slugOf(slug)) return { problem: text.noTitle };
  if (publish && !canPublish(note)) return { problem: text.unfinished };
  try {
    const files = await readNoteFiles();
    const old = files.get(from.slug ?? slug);
    const there = files.get(slug);
    const moved = slug !== from.slug;
    // The address /admin/notes/new/ is the screen for a new note
    if (moved && (slug === "new" || there?.draft || there?.live)) return { problem: text.taken };
    if (moved && from.slug && old?.live) return { problem: text.fixed };

    const before = old?.live;
    const today = dayOf(new Date());
    const next: NoteData = {
      ...note,
      minutes: before?.body === note.body ? before.minutes : countMinutes(note.body),
      updated: before ? (textOf(before) === textOf(note) ? before.updated : today) : note.date,
    };
    const file: NoteFile = publish ? { live: next } : { draft: next, live: before };
    const etag = await writeNote(slug, file, moved ? there?.etag : from.etag);
    if (moved && from.slug) await writeNote(from.slug, {}, from.etag);
    if (publish) refresh();
    return { etag };
  } catch (error) {
    return { problem: problemOf(error) };
  }
}

// Taking a note off the site keeps it as a draft. S3 keeps the old versions of a deleted one.
export async function takeNote(slug: string, etag: string | undefined, remove: boolean): Promise<SaveResult> {
  if (!(await isAdmin())) return { problem: save.signedOut };
  if (!bucket) return { problem: save.noBucket };
  try {
    const file = (await readNoteFiles()).get(slug);
    if (!file) return { problem: save.conflict };
    await writeNote(slug, remove ? {} : { draft: file.draft ?? file.live }, etag);
    refresh();
    return {};
  } catch (error) {
    return { problem: problemOf(error) };
  }
}
