import { useEffect, useRef, useState } from "react";
import type { NoteListData, NoteSummary, NoteView, Topic } from "@/types/note";
import {
  filterNotes,
  hasTopic,
  isInCatalog,
  positionLabel,
  readNoteView,
  sortNotes,
  writeNoteView,
} from "@/utils/note";

const usualPageSize = 10;

function countNotes(notes: NoteSummary[], topic: string) {
  return notes.filter((note) => hasTopic(note, topic)).length;
}

function toTopicOption({ key, label }: Topic, notes: NoteSummary[]) {
  const count = countNotes(notes, key);

  return { value: key, label: `${label} (${count})`, count };
}

export function useNoteList({ notes, topics, catalogs, settings }: NoteListData) {
  const pageSize = Math.floor(Number(settings.pageSize)) || usualPageSize;
  const [view, setView] = useState(readNoteView("", settings.sort));
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    setView(readNoteView(location.search, settings.sort));
  }, [settings.sort]);

  // An address can name a topic or a catalog that is gone. Then it filters nothing.
  const tag = notes.some((note) => hasTopic(note, view.tag)) ? view.tag : "";
  const catalog = notes.some((note) => isInCatalog(note, view.catalog)) ? view.catalog : "";

  const ordered = sortNotes(notes, view.sort);
  const found = filterNotes(ordered, { ...view, tag, catalog });

  const lastPage = Math.max(1, Math.ceil(found.length / pageSize));
  const page = Math.min(view.page, lastPage);
  const onPage = found.slice((page - 1) * pageSize, page * pageSize);

  const topicOptions = topics
    .filter((topic) => !catalog || topic.catalog === catalog)
    .map((topic) => toTopicOption(topic, notes))
    .filter(({ count }) => count > 0)
    .map(({ value, label }) => ({ value, label }));

  const usedCatalogs = new Set(notes.flatMap((note) => note.topics).map((topic) => topic.catalog));
  const catalogOptions = catalogs.filter(({ value }) => usedCatalogs.has(value));

  const changeView = (next: NoteView) => {
    const address = writeNoteView(next, settings.sort);

    setView(next);
    history.replaceState(null, "", address ? `?${address}` : location.pathname);
  };

  // Another filter starts at the first page
  const filter = (next: Partial<NoteView>) => {
    changeView({ ...view, page: 1, ...next });
  };

  const openPage = (next: number) => {
    changeView({ ...view, page: next });
    listRef.current?.focus({ preventScroll: true });
    listRef.current?.scrollIntoView();
  };

  return {
    query: view.query,
    sort: view.sort,
    tag,
    catalog,
    page,
    pageSize,
    topicOptions,
    catalogOptions,
    ordered,
    listRef,
    total: found.length,
    position: positionLabel(page, pageSize, found.length),
    isOnPage: (note: NoteSummary) => onPage.includes(note),
    filter,
    openPage,
  };
}
