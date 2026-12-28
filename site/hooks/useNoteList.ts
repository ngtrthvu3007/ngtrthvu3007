import { useEffect, useRef, useState } from "react";
import { patterns } from "@/constants/patterns";
import { fill, messages } from "@/lib/messages";
import type { NoteSummary, Topic } from "@/lib/noteData";
import type { NoteSort, WritingSettings } from "@/lib/siteData";

const { writing } = messages;

type View = { query: string; tag: string; catalog: string; sort: NoteSort; page: number };

const searchText = ({ title, summary, topics }: NoteSummary) =>
  [title, summary, ...topics.map(({ label }) => label)].join(" ").toLowerCase();

const readAddress = (start: View): View => {
  const params = new URLSearchParams(location.search);
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? "",
    tag: params.get("tag") ?? "",
    catalog: params.get("catalog") ?? "",
    sort: sort === "newest" || sort === "oldest" ? sort : start.sort,
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  };
};

const writeAddress = ({ query, tag, catalog, sort, page }: View, start: View) => {
  const fields = {
    q: query.trim(),
    tag,
    catalog,
    sort: sort === start.sort ? "" : sort,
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

// The notes come in with the newest first
export function useNoteList(notes: NoteSummary[], settings: WritingSettings) {
  const pageSize = Math.floor(Number(settings.pageSize)) || 10;
  const start: View = { query: "", tag: "", catalog: "", sort: settings.sort, page: 1 };
  const [view, setView] = useState(start);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => setView(readAddress(start)), []);

  const change = (next: View) => {
    setView(next);
    writeAddress(next, start);
  };

  const words = view.query.toLowerCase().split(patterns.whitespace).filter(Boolean);
  const ordered = (view.sort === "oldest" ? notes.toReversed() : notes).toSorted(
    (first, second) => Number(second.pinned ?? false) - Number(first.pinned ?? false),
  );
  // An address can name a topic or a catalog that is gone. Then it filters nothing.
  const known = (test: (topic: Topic) => boolean) => notes.some(({ topics }) => topics.some(test));
  const tag = known(({ key }) => key === view.tag) ? view.tag : "";
  const catalog = known((topic) => topic.catalog === view.catalog) ? view.catalog : "";
  const found = ordered.filter(
    (note) =>
      (!tag || note.topics.some(({ key }) => key === tag)) &&
      (!catalog || note.topics.some((topic) => topic.catalog === catalog)) &&
      words.every((word) => searchText(note).includes(word)),
  );
  const page = Math.min(view.page, Math.max(1, Math.ceil(found.length / pageSize)));

  return {
    ...view,
    tag,
    catalog,
    page,
    pageSize,
    ordered,
    listRef,
    total: found.length,
    position: positionLabel(page, pageSize, found.length),
    shown: new Set(found.slice((page - 1) * pageSize, page * pageSize).map(({ slug }) => slug)),
    set: (next: Partial<View>) => change({ ...view, page: 1, ...next }),
    openPage: (next: number) => {
      change({ ...view, page: next });
      listRef.current?.focus({ preventScroll: true });
      listRef.current?.scrollIntoView();
    },
  };
}
