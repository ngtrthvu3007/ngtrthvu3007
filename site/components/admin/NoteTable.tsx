"use client";
import { DeleteOutlined, ExportOutlined, MoreOutlined, StopOutlined } from "@ant-design/icons";
import { Alert, type MenuProps, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { useCatalogs } from "@/hooks/admin";
import { withdrawNote } from "@/lib/noteActions";
import type { Item } from "@/types/item";
import type { NoteResult, NoteStatus, PlainNote } from "@/types/note";
import { findTopics } from "@/utils/note";
import { toOptions } from "@/utils/object";
import { notePath } from "@/utils/page";
import { fillText, matchesQuery } from "@/utils/text";
import { ActionMenu } from "./ActionMenu";
import { AdminLink } from "./AdminLink";
import { useDraft } from "./DraftProvider";
import { useNotes } from "./NotesProvider";
import { SearchBox } from "./SearchBox";

const { list, menu, notes: text, common, save } = adminMessages;

export type NoteRow = PlainNote & { status: NoteStatus; etag?: string };

const statusFilters = toOptions(text.statuses).map(({ value, label }) => ({ value, text: label }));

const statusColors: Record<NoteStatus, string | undefined> = {
  live: "success",
  changed: "warning",
  draft: undefined,
};

function toTopicFilter({ id, label }: Item) {
  return { value: id, text: label };
}

export function NoteTable({ rows }: { rows: NoteRow[] }) {
  const { complete, keepNote } = useNotes();
  const { master } = useDraft();
  const { groupByCatalog } = useCatalogs();
  const [query, setQuery] = useState("");
  const [problem, setProblem] = useState("");

  const topicLabels = ({ tags }: NoteRow) => findTopics(master, tags).map(({ label }) => label);

  const shown = rows.filter((row) => {
    const texts = [row.title, row.slug, row.summary].concat(topicLabels(row));

    return matchesQuery(query, texts);
  });

  // Topics in their catalog, once there is more than one
  const catalogs = groupByCatalog(master.topics.items).filter(({ items }) => items.length > 0);
  const catalogFilters = catalogs.map(({ id = "", label, items }) => ({
    value: `catalog-${id}`,
    text: label,
    children: items.map(toTopicFilter),
  }));
  const plainFilters = catalogs.flatMap(({ items }) => items).map(toTopicFilter);
  const topicFilters = catalogs.length > 1 ? catalogFilters : plainFilters;

  // Takes the note off the site, or deletes it with its draft
  const withdraw = async ({ slug, title, etag }: NoteRow, remove: boolean) => {
    const question = remove ? text.removeAsk : text.takeDownAsk;
    if (!window.confirm(fillText(question, { name: title }))) return;

    const failed: NoteResult = { problem: save.failed };
    const result = await withdrawNote(slug, etag, remove).catch(() => failed);

    setProblem(result.problem ?? "");
    keepNote(slug, result);
  };

  const rowMenu = (row: NoteRow): MenuProps["items"] => {
    const isDraft = row.status === "draft";

    return [
      {
        key: "open",
        icon: <ExportOutlined />,
        label: common.open,
        disabled: isDraft,
        onClick: () => window.open(notePath(row.slug)),
      },
      {
        key: "take",
        icon: <StopOutlined />,
        label: text.takeDown,
        disabled: isDraft || !complete,
        onClick: () => withdraw(row, false),
      },
      { type: "divider" },
      {
        key: "remove",
        icon: <DeleteOutlined />,
        label: menu.remove,
        danger: true,
        disabled: !complete,
        onClick: () => withdraw(row, true),
      },
    ];
  };

  const columns: TableColumnsType<NoteRow> = [
    {
      title: text.heading,
      dataIndex: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (title: string, { slug, pinned }) => (
        <div className="max-w-md min-w-56 whitespace-normal">
          <AdminLink href={`${adminPath}notes/${slug}/`} className="font-medium wrap-anywhere hover:underline">
            {title}
          </AdminLink>
          {pinned && <Tag className="ms-2">{text.pinnedShort}</Tag>}
        </div>
      ),
    },
    {
      title: text.topics,
      key: "topics",
      filters: topicFilters,
      filterMode: "tree",
      filterSearch: true,
      onFilter: (value, { tags }) => tags.includes(String(value)),
      render: (_, row) => <span className="text-muted-foreground">{topicLabels(row).join(", ")}</span>,
    },
    {
      title: text.status,
      dataIndex: "status",
      filters: statusFilters,
      onFilter: (value, { status }) => status === value,
      render: (status: NoteStatus) => <Tag color={statusColors[status]}>{text.statuses[status]}</Tag>,
    },
    {
      title: text.date,
      dataIndex: "date",
      defaultSortOrder: "descend",
      sorter: (a, b) => a.date.localeCompare(b.date),
      render: (date: string) => <span className="font-mono text-tiny">{date}</span>,
    },
    {
      key: "menu",
      align: "end",
      render: (_, row) => (
        <ActionMenu
          id={`note-${row.slug}`}
          icon={<MoreOutlined />}
          aria-label={fillText(menu.options, { name: row.title })}
          items={rowMenu(row)}
        />
      ),
    },
  ];

  return (
    <div>
      {problem && <Alert type="error" showIcon role="alert" title={problem} className="mb-4 text-sm" />}
      <div className="mb-3 flex">
        <SearchBox label={text.search} value={query} onChange={setQuery} />
      </div>
      <Table<NoteRow>
        rowKey="slug"
        size="small"
        dataSource={shown}
        locale={{ emptyText: query.trim() ? list.noMatch : list.empty }}
        scroll={{ x: "max-content" }}
        pagination={{
          defaultPageSize: 20,
          hideOnSinglePage: true,
          showSizeChanger: false,
          showTotal: (count) => fillText(text.count, { count }),
        }}
        columns={columns}
      />
    </div>
  );
}
