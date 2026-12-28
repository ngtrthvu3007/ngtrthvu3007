import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import type { NoteSummary, NoteView } from "@/types/note";
import type { NoteSort } from "@/types/site";
import { fill, partsOf } from "./text";

const { writing } = messages;

export const hasTopic = ({ topics }: NoteSummary, wanted: string) => topics.some(({ key }) => key === wanted);

export const isInCatalog = ({ topics }: NoteSummary, wanted: string) =>
  topics.some(({ catalog }) => catalog === wanted);

// The view as the address of the page says it. What is missing there is as it starts.
export const viewFrom = (address: string, firstSort: NoteSort): NoteView => {
  const params = new URLSearchParams(address);
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? "",
    tag: params.get("tag") ?? "",
    catalog: params.get("catalog") ?? "",
    sort: sort === "newest" || sort === "oldest" ? sort : firstSort,
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  };
};

export const addressOf = ({ query, tag, catalog, sort, page }: NoteView, firstSort: NoteSort) => {
  const fields = {
    q: query.trim(),
    tag,
    catalog,
    sort: sort === firstSort ? "" : sort,
    page: page > 1 ? String(page) : "",
  };
  return new URLSearchParams(Object.entries(fields).filter(([, value]) => value)).toString();
};

// The notes come in with the newest first. Pinned ones stay on top.
export const sortNotes = (notes: NoteSummary[], sort: NoteSort) =>
  (sort === "oldest" ? notes.toReversed() : notes).toSorted(
    (first, second) => Number(second.pinned ?? false) - Number(first.pinned ?? false),
  );

const searchText = ({ title, summary, topics }: NoteSummary) =>
  [title, summary, ...topics.map(({ label }) => label)].join(" ").toLowerCase();

export const filterNotes = (notes: NoteSummary[], { query, tag, catalog }: NoteView) => {
  const words = partsOf(query.toLowerCase(), patterns.whitespace);
  return notes.filter(
    (note) =>
      (!tag || hasTopic(note, tag)) &&
      (!catalog || isInCatalog(note, catalog)) &&
      words.every((word) => searchText(note).includes(word)),
  );
};

export const positionLabel = (page: number, pageSize: number, count: number) => {
  if (!count) return writing.nothing;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);
  return fill(writing.position, { range: from === to ? from : `${from}–${to}`, count });
};
