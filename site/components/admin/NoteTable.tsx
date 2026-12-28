"use client";
import { DeleteOutlined, ExportOutlined, MoreOutlined, StopOutlined } from "@ant-design/icons";
import { Alert, Table, Tag } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCatalogs } from "@/hooks/useCatalogs";
import { adminMessages } from "@/lib/adminMessages";
import { fill } from "@/lib/messages";
import { takeNote } from "@/lib/noteActions";
import { type NoteStatus, type PlainNote, topicsIn } from "@/lib/noteData";
import { notePath } from "@/lib/site";
import { ActionMenu } from "./ActionMenu";
import { useDraft } from "./DraftProvider";
import { SearchBox } from "./SearchBox";

const { list, menu, notes: text, common, save } = adminMessages;

export type NoteRow = PlainNote & { status: NoteStatus; etag?: string };

const statuses = Object.entries(text.statuses).map(([value, label]) => ({ value, text: label }));

export function NoteTable({ rows }: { rows: NoteRow[] }) {
  const router = useRouter();
  const { master } = useDraft();
  const { byCatalog } = useCatalogs();
  const [query, setQuery] = useState("");
  const [problem, setProblem] = useState("");
  const wanted = query.trim().toLowerCase();
  const labelsOf = ({ tags }: NoteRow) => topicsIn(master, tags).map(({ label }) => label);
  const shown = rows.filter((row) =>
    [row.title, row.slug, row.summary, ...labelsOf(row)].some((part) => part.toLowerCase().includes(wanted)),
  );
  // Topics in their catalog, once there is more than one
  const catalogs = byCatalog(master.topics.items).filter(({ items }) => items.length);
  const topics = catalogs.map(({ id = "", label, items }) => ({
    text: label,
    value: `catalog-${id}`,
    children: items.map((topic) => ({ text: topic.label, value: topic.id })),
  }));

  const take = async ({ slug, title, etag }: NoteRow, remove: boolean) => {
    if (!window.confirm(fill(remove ? text.removeAsk : text.takeDownAsk, { name: title }))) return;
    const result = await takeNote(slug, etag, remove).catch(() => ({ problem: save.failed }));
    setProblem(result.problem ?? "");
    router.refresh();
  };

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
        locale={{ emptyText: wanted ? list.noMatch : list.empty }}
        scroll={{ x: "max-content" }}
        pagination={{
          defaultPageSize: 20,
          hideOnSinglePage: true,
          showSizeChanger: false,
          showTotal: (count) => fill(text.count, { count }),
        }}
        columns={[
          {
            title: text.heading,
            dataIndex: "title",
            sorter: (a, b) => a.title.localeCompare(b.title),
            render: (title: string, { slug, pinned }) => (
              <div className="max-w-md min-w-56 whitespace-normal">
                <Link href={`/admin/notes/${slug}/`} className="font-medium wrap-anywhere hover:underline">
                  {title}
                </Link>
                {pinned && <Tag className="ms-2">{text.pinnedShort}</Tag>}
              </div>
            ),
          },
          {
            title: text.topics,
            key: "topics",
            filters: topics.length > 1 ? topics : topics.flatMap(({ children }) => children),
            filterMode: "tree",
            filterSearch: true,
            onFilter: (value, { tags }) => tags.includes(String(value)),
            render: (_, row) => <span className="text-muted-foreground">{labelsOf(row).join(", ")}</span>,
          },
          {
            title: text.status,
            dataIndex: "status",
            filters: statuses,
            onFilter: (value, { status }) => status === value,
            render: (status: NoteStatus) => (
              <Tag color={status === "live" ? "success" : status === "changed" ? "warning" : undefined}>
                {text.statuses[status]}
              </Tag>
            ),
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
                aria-label={fill(menu.options, { name: row.title })}
                items={[
                  {
                    key: "open",
                    icon: <ExportOutlined />,
                    label: common.open,
                    disabled: row.status === "draft",
                    onClick: () => window.open(notePath(row.slug)),
                  },
                  {
                    key: "take",
                    icon: <StopOutlined />,
                    label: text.takeDown,
                    disabled: row.status === "draft",
                    onClick: () => take(row, false),
                  },
                  { type: "divider" },
                  {
                    key: "remove",
                    icon: <DeleteOutlined />,
                    label: menu.remove,
                    danger: true,
                    onClick: () => take(row, true),
                  },
                ]}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
