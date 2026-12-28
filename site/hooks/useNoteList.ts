import { useEffect, useRef, useState } from "react";
import type { NoteListData, NoteSummary, NoteView } from "@/types/note";
import { addressOf, filterNotes, hasTopic, isInCatalog, positionLabel, sortNotes, viewFrom } from "@/utils/noteList";

export function useNoteList({ notes, topics, catalogs, settings }: NoteListData) {
  const pageSize = Math.floor(Number(settings.pageSize)) || 10;
  const [view, setView] = useState(viewFrom("", settings.sort));
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => setView(viewFrom(location.search, settings.sort)), [settings.sort]);

  const changeView = (next: NoteView) => {
    setView(next);
    const address = addressOf(next, settings.sort);
    history.replaceState(null, "", address ? `?${address}` : location.pathname);
  };

  // An address can name a topic or a catalog that is gone. Then it filters nothing.
  const tag = notes.some((note) => hasTopic(note, view.tag)) ? view.tag : "";
  const catalog = notes.some((note) => isInCatalog(note, view.catalog)) ? view.catalog : "";

  const ordered = sortNotes(notes, view.sort);
  const found = filterNotes(ordered, { ...view, tag, catalog });
  const page = Math.min(view.page, Math.max(1, Math.ceil(found.length / pageSize)));
  const onPage = found.slice((page - 1) * pageSize, page * pageSize);

  const topicOptions = topics
    .filter((topic) => !catalog || topic.catalog === catalog)
    .map(({ key, label }) => ({ value: key, label, count: notes.filter((note) => hasTopic(note, key)).length }))
    .flatMap(({ value, label, count }) => (count ? [{ value, label: `${label} (${count})` }] : []));
  const catalogOptions = catalogs.filter(({ value }) => notes.some((note) => isInCatalog(note, value)));

  return {
    ...{ query: view.query, sort: view.sort, tag, catalog, page, pageSize },
    ...{ topicOptions, catalogOptions, ordered, listRef },
    total: found.length,
    position: positionLabel(page, pageSize, found.length),
    isOnPage: (note: NoteSummary) => onPage.includes(note),
    // Another filter starts at the first page
    filter: (next: Partial<NoteView>) => changeView({ ...view, page: 1, ...next }),
    openPage: (next: number) => {
      changeView({ ...view, page: next });
      listRef.current?.focus({ preventScroll: true });
      listRef.current?.scrollIntoView();
    },
  };
}
