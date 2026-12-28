"use client";
import { SearchOutlined } from "@ant-design/icons";
import { Input, Pagination, Select } from "antd";
import { useNoteList } from "@/hooks/useNoteList";
import { messages } from "@/lib/messages";
import type { NoteSummary, Topic } from "@/lib/noteData";
import type { NoteSort, WritingSettings } from "@/lib/siteData";
import { NoteItem } from "./NoteItem";

const { writing } = messages;

const sorts: { value: NoteSort; label: string }[] = [
  { value: "newest", label: writing.newest },
  { value: "oldest", label: writing.oldest },
];
const picker =
  "px-0 py-1 font-mono text-tiny/[1.4] text-muted-foreground outline-none hover:text-foreground focus-within:text-foreground [&_.ant-select-content]:opacity-100 [&_.ant-select-content]:decoration-primary [&_.ant-select-content]:underline-offset-4 focus-within:[&_.ant-select-content]:underline";

const pickerProps = {
  variant: "borderless" as const,
  popupMatchSelectWidth: false,
  classNames: { popup: { listItem: "font-mono text-[0.8125rem]" } },
  className: picker,
};

type Option = { value: string; label: string };
type NoteListProps = { notes: NoteSummary[]; topics: Topic[]; catalogs: Option[]; settings: WritingSettings };

export function NoteList({ notes, topics, catalogs, settings }: NoteListProps) {
  const list = useNoteList(notes, settings);
  const topicOptions = topics
    .filter(({ catalog }) => !list.catalog || catalog === list.catalog)
    .map(({ key, label }) => ({
      value: key,
      label,
      count: notes.filter((note) => note.topics.some((topic) => topic.key === key)).length,
    }))
    .filter(({ count }) => count)
    .map(({ value, label, count }) => ({ value, label: `${label} (${count})` }));
  const catalogOptions = catalogs.filter(({ value }) =>
    notes.some((note) => note.topics.some(({ catalog }) => catalog === value)),
  );

  return (
    <>
      {settings.search && (
        <Input
          allowClear
          prefix={<SearchOutlined />}
          classNames={{ prefix: "mr-1 text-muted-foreground" }}
          value={list.query}
          placeholder={writing.search}
          aria-label={writing.search}
          onChange={({ target }) => list.set({ query: target.value })}
          className="mt-8 border-border bg-transparent py-1.5 hover:not-focus-within:border-input focus-within:border-primary noscript:hidden"
        />
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 noscript:hidden">
        <p role="status" className="font-mono text-tiny/[1.4] text-muted-foreground">
          {list.position}
        </p>
        <div className="flex flex-wrap gap-x-5">
          {settings.filter && catalogOptions.length > 1 && (
            <Select
              {...pickerProps}
              value={list.catalog}
              aria-label={writing.catalog}
              options={[{ value: "", label: writing.allCatalogs }, ...catalogOptions]}
              // A topic belongs to one catalog, so another catalog starts with all of its topics
              onChange={(catalog) => list.set({ catalog, tag: "" })}
            />
          )}
          {settings.filter && (
            <Select
              {...pickerProps}
              listHeight={400}
              value={list.tag}
              aria-label={writing.filter}
              options={[{ value: "", label: writing.allTags }, ...topicOptions]}
              onChange={(tag) => list.set({ tag })}
            />
          )}
          {settings.sorter && (
            <Select<NoteSort>
              {...pickerProps}
              value={list.sort}
              aria-label={writing.sort}
              options={sorts}
              onChange={(sort) => list.set({ sort })}
            />
          )}
        </div>
      </div>
      <ol ref={list.listRef} tabIndex={-1} hidden={!list.total} className="mt-2 border-t border-border outline-none">
        {list.ordered.map((note) => (
          <NoteItem key={note.slug} note={note} level={2} hidden={!list.shown.has(note.slug)} />
        ))}
      </ol>
      <Pagination
        current={list.page}
        total={list.total}
        pageSize={list.pageSize}
        onChange={list.openPage}
        align="center"
        showSizeChanger={false}
        hideOnSinglePage
        aria-label={writing.pages}
        className="mt-8 noscript:hidden"
        classNames={{
          item: "border-transparent bg-transparent font-mono text-[0.875rem] [&.ant-pagination-item-active]:border-border",
        }}
      />
    </>
  );
}
