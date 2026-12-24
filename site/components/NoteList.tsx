"use client";
import { SearchOutlined } from "@ant-design/icons";
import { Input, Pagination, Select } from "antd";
import { type NoteTag, noteTags } from "@/constants/noteTags";
import { type NoteSort, useNoteList } from "@/hooks/useNoteList";
import { messages } from "@/lib/messages";
import { NoteItem, type NoteSummary } from "./NoteItem";

const { writing } = messages;

const tags = Object.keys(noteTags) as NoteTag[];
const sorts: { value: NoteSort; label: string }[] = [
  { value: "newest", label: writing.newest },
  { value: "oldest", label: writing.oldest },
];
const picker =
  "px-0 py-1 font-mono text-tiny/[1.4] text-muted-foreground outline-none hover:text-foreground focus-within:text-foreground [&_.ant-select-content]:opacity-100 [&_.ant-select-content]:decoration-primary [&_.ant-select-content]:underline-offset-4 focus-within:[&_.ant-select-content]:underline";

const popup = { popup: { listItem: "font-mono text-[0.8125rem]" } };

export function NoteList({ notes, pageSize }: { notes: NoteSummary[]; pageSize: number }) {
  const list = useNoteList(notes, pageSize);
  const topics = tags
    .map((name) => ({ name, count: notes.filter((note) => note.tags.includes(name)).length }))
    .filter(({ count }) => count)
    .map(({ name, count }) => ({ value: name, label: `${noteTags[name]} (${count})` }));

  return (
    <>
      <Input
        allowClear
        prefix={<SearchOutlined />}
        classNames={{ prefix: "mr-1 text-muted-foreground" }}
        value={list.query}
        placeholder={writing.search}
        aria-label={writing.search}
        onChange={({ target }) => list.search(target.value)}
        className="mt-8 border-border bg-transparent py-1.5 hover:not-focus-within:border-input focus-within:border-primary noscript:hidden"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 noscript:hidden">
        <p role="status" className="font-mono text-tiny/[1.4] text-muted-foreground">
          {list.position}
        </p>
        <div className="flex gap-x-5">
          <Select<NoteTag | "">
            variant="borderless"
            popupMatchSelectWidth={false}
            listHeight={400}
            value={list.tag}
            aria-label={writing.filter}
            options={[{ value: "", label: writing.allTags }, ...topics]}
            onChange={list.chooseTag}
            classNames={popup}
            className={picker}
          />
          <Select<NoteSort>
            variant="borderless"
            popupMatchSelectWidth={false}
            value={list.sort}
            aria-label={writing.sort}
            options={sorts}
            onChange={list.chooseSort}
            classNames={popup}
            className={picker}
          />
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
        pageSize={pageSize}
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
