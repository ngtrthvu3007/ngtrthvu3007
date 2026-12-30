import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import type {
  Note,
  NoteFile,
  NoteStatus,
  NoteSummary,
  NoteView,
  PlainNote,
  SavedNote,
  Topic,
  Topics,
} from "@/types/note";
import type { NoteSort } from "@/types/site";
import { findByIds } from "./items";
import { fillText, splitText } from "./text";

const { writing } = messages;

const wordsPerMinute = 200;

export function noteStatus({ draft, live }: NoteFile): NoteStatus {
  if (!live) return "draft";

  return draft ? "changed" : "live";
}

// What visitors see, the newest first
export function liveNotes(files: Map<string, SavedNote>): Note[] {
  const notes = Array.from(files, ([slug, { live }]) => live && { ...live, slug });

  return notes.filter((note) => note !== undefined).toSorted((first, second) => second.date.localeCompare(first.date));
}

export function findTopics({ topics }: Topics, ids: string[]): Topic[] {
  const found = findByIds(topics.items, ids);

  return found.map(({ id, label, detail, catalog }) => ({
    key: detail || id,
    label,
    catalog,
  }));
}

export function toPlainNote(note: Note): PlainNote {
  return {
    slug: note.slug,
    title: note.title,
    date: note.date,
    summary: note.summary,
    minutes: note.minutes,
    pinned: note.pinned,
    tags: note.tags,
  };
}

export function toNoteSummary(note: PlainNote, master: Topics): NoteSummary {
  return { ...note, topics: findTopics(master, note.tags) };
}

export function countMinutes(body: string) {
  const text = body.replace(patterns.svgOrTag, " ");
  const words = text.split(patterns.whitespace).filter(Boolean);
  const minutes = Math.round(words.length / wordsPerMinute);

  return Math.max(1, minutes);
}

export function hasTopic({ topics }: NoteSummary, wanted: string) {
  return topics.some(({ key }) => key === wanted);
}

export function isInCatalog({ topics }: NoteSummary, wanted: string) {
  return topics.some(({ catalog }) => catalog === wanted);
}

function readPage(text: string | null) {
  const page = Math.floor(Number(text)) || 1;

  return Math.max(1, page);
}

// The view as the address of the page says it. What is missing there is as it starts.
export function readNoteView(address: string, firstSort: NoteSort): NoteView {
  const params = new URLSearchParams(address);
  const sort = params.get("sort");
  const isKnownSort = sort === "newest" || sort === "oldest";

  return {
    query: params.get("q") ?? "",
    tag: params.get("tag") ?? "",
    catalog: params.get("catalog") ?? "",
    sort: isKnownSort ? sort : firstSort,
    page: readPage(params.get("page")),
  };
}

export function writeNoteView({ query, tag, catalog, sort, page }: NoteView, firstSort: NoteSort) {
  const fields = {
    q: query.trim(),
    tag,
    catalog,
    sort: sort === firstSort ? "" : sort,
    page: page > 1 ? String(page) : "",
  };
  const filled = Object.entries(fields).filter(([, value]) => value);

  return new URLSearchParams(filled).toString();
}

// The notes come in with the newest first. Pinned ones stay on top.
export function sortNotes(notes: NoteSummary[], sort: NoteSort) {
  const sorted = sort === "oldest" ? notes.toReversed() : notes;
  const pinned = sorted.filter((note) => note.pinned);
  const others = sorted.filter((note) => !note.pinned);

  return pinned.concat(others);
}

function searchText({ title, summary, topics }: NoteSummary) {
  const labels = topics.map(({ label }) => label);

  return [title, summary, labels].flat().join(" ").toLowerCase();
}

export function filterNotes(notes: NoteSummary[], { query, tag, catalog }: NoteView) {
  const words = splitText(query.toLowerCase(), patterns.whitespace);

  const hasEveryWord = (note: NoteSummary) => {
    const text = searchText(note);

    return words.every((word) => text.includes(word));
  };

  return notes
    .filter((note) => !tag || hasTopic(note, tag))
    .filter((note) => !catalog || isInCatalog(note, catalog))
    .filter(hasEveryWord);
}

export function positionLabel(page: number, pageSize: number, count: number) {
  if (!count) return writing.nothing;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);
  const range = from === to ? from : `${from}–${to}`;

  return fillText(writing.position, { range, count });
}

// Swedish dates are written the way a day is saved: 2026-12-28
const vietnamDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });

export function dayOf(date: Date) {
  return vietnamDay.format(date);
}

export function today() {
  return dayOf(new Date());
}

export function isDay(text: string) {
  const date = new Date(text);

  if (Number.isNaN(date.getTime())) return false;

  // Date reads February 30 as March 2, so a real day is one that comes back the same
  const sameDay = date.toISOString().slice(0, "2026-12-28".length);

  return sameDay === text;
}
