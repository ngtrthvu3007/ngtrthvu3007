"use client";
import { SearchOutlined } from "@ant-design/icons";
import { Input, Pagination, Select } from "antd";
import { messages } from "@/constants/messages";
import { useNoteList } from "@/hooks";
import type { NoteListData } from "@/types/note";
import type { NoteSort } from "@/types/site";
import { NoteItem } from "./NoteItem";

const { writing } = messages;

const sorts: { value: NoteSort; label: string }[] = [
  { value: "newest", label: writing.newest },
  { value: "oldest", label: writing.oldest },
];
const allCatalogs = { value: "", label: writing.allCatalogs };
const allTopics = { value: "", label: writing.allTags };

const picker =
  "px-0 py-1 font-mono text-tiny/[1.4] text-muted-foreground outline-none hover:text-foreground focus-within:text-foreground [&_.ant-select-content]:opacity-100 [&_.ant-select-content]:decoration-primary [&_.ant-select-content]:underline-offset-4 focus-within:[&_.ant-select-content]:underline";

const pickerProps = {
  variant: "borderless" as const,
  popupMatchSelectWidth: false,
  classNames: { popup: { listItem: "font-mono text-[0.8125rem]" } },
  className: picker,
};

export function NoteList(props: NoteListData) {
  const { settings } = props;
  const list = useNoteList(props);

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
          onChange={({ target }) => list.filter({ query: target.value })}
          className="mt-8 border-border bg-transparent py-1.5 hover:not-focus-within:border-input focus-within:border-primary noscript:hidden"
        />
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 noscript:hidden">
        <p role="status" className="font-mono text-tiny/[1.4] text-muted-foreground">
          {list.position}
        </p>
        <div className="flex flex-wrap gap-x-5">
          {settings.filter && list.catalogOptions.length > 1 && (
            <Select
              {...pickerProps}
              value={list.catalog}
              aria-label={writing.catalog}
              options={[allCatalogs].concat(list.catalogOptions)}
              // A topic belongs to one catalog, so another catalog starts with all of its topics
              onChange={(catalog) => list.filter({ catalog, tag: "" })}
            />
          )}
          {settings.filter && (
            <Select
              {...pickerProps}
              listHeight={400}
              value={list.tag}
              aria-label={writing.filter}
              options={[allTopics].concat(list.topicOptions)}
              onChange={(tag) => list.filter({ tag })}
            />
          )}
          {settings.sorter && (
            <Select<NoteSort>
              {...pickerProps}
              value={list.sort}
              aria-label={writing.sort}
              options={sorts}
              onChange={(sort) => list.filter({ sort })}
            />
          )}
        </div>
      </div>
      <ol ref={list.listRef} tabIndex={-1} hidden={!list.total} className="mt-2 border-t border-border outline-none">
        {list.ordered.map((note) => (
          <NoteItem key={note.slug} note={note} level={2} hidden={!list.isOnPage(note)} />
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
