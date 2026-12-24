import { useEffect, useRef, useState } from "react";
import type { NoteSummary } from "@/components/NoteItem";
import { isNoteTag, type NoteTag, noteTags } from "@/constants/noteTags";
import { patterns } from "@/constants/patterns";
import { fill, messages } from "@/lib/messages";

const { writing } = messages;

export type NoteSort = "newest" | "oldest";
type View = { query: string; tag: NoteTag | ""; sort: NoteSort; page: number };

const searchText = ({ title, summary, tags }: NoteSummary) =>
  [title, summary, ...tags.map((tag) => noteTags[tag])].join(" ").toLowerCase();

const readAddress = (): View => {
  const params = new URLSearchParams(location.search);
  const tag = params.get("tag") ?? "";
  return {
    query: params.get("q") ?? "",
    tag: isNoteTag(tag) ? tag : "",
    sort: params.get("sort") === "oldest" ? "oldest" : "newest",
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  };
};

const writeAddress = ({ query, tag, sort, page }: View) => {
  const fields = {
    q: query.trim(),
    tag,
    sort: sort === "oldest" ? sort : "",
    page: page > 1 ? String(page) : "",
  };
  const params = new URLSearchParams(Object.entries(fields).filter(([, value]) => value));
  history.replaceState(null, "", params.size ? `?${params}` : location.pathname);
};

const positionLabel = (page: number, pageSize: number, count: number) => {
  if (!count) return writing.nothing;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);
  return fill(writing.position, { range: from === to ? from : `${from}–${to}`, count });
};

export function useNoteList(notes: NoteSummary[], pageSize: number) {
  const [view, setView] = useState<View>({ query: "", tag: "", sort: "newest", page: 1 });
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => setView(readAddress()), []);

  const change = (next: View) => {
    setView(next);
    writeAddress(next);
  };

  const words = view.query.toLowerCase().split(patterns.whitespace).filter(Boolean);
  const ordered = view.sort === "oldest" ? notes.toReversed() : notes;
  const found = ordered.filter(
    (note) => (!view.tag || note.tags.includes(view.tag)) && words.every((word) => searchText(note).includes(word)),
  );
  const page = Math.min(view.page, Math.max(1, Math.ceil(found.length / pageSize)));

  return {
    ...view,
    page,
    ordered,
    listRef,
    total: found.length,
    position: positionLabel(page, pageSize, found.length),
    shown: new Set(found.slice((page - 1) * pageSize, page * pageSize).map(({ slug }) => slug)),
    search: (query: string) => change({ ...view, query, page: 1 }),
    chooseTag: (tag: View["tag"]) => change({ ...view, tag, page: 1 }),
    chooseSort: (sort: NoteSort) => change({ ...view, sort, page: 1 }),
    openPage: (next: number) => {
      change({ ...view, page: next });
      listRef.current?.focus({ preventScroll: true });
      listRef.current?.scrollIntoView();
    },
  };
}
