"use client";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Input, Table } from "antd";
import { useState } from "react";
import { type NoteTag, noteTags } from "@/constants/noteTags";
import { notesPath } from "@/hooks/useNoteEditor";
import { adminMessages } from "@/lib/adminMessages";
import type { Note } from "@/lib/notes";
import { AdminHeading } from "./AdminHeading";
import { NoteStatus } from "./NoteStatus";
import { MetaText, tableClass, TitleLink } from "./tableParts";

export type NoteRow = Pick<Note, "slug" | "title" | "status" | "tags" | "date" | "updated">;

const { notes: text } = adminMessages;

const renderDate = (date: string) => <MetaText>{date}</MetaText>;

export function NoteTable({ notes }: { notes: NoteRow[] }) {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();

  return (
    <>
      <AdminHeading title={text.title}>
        <Button type="primary" href={`${notesPath}new/`} icon={<PlusOutlined />}>
          {text.add}
        </Button>
      </AdminHeading>
      <Input
        allowClear
        prefix={<SearchOutlined />}
        value={query}
        placeholder={text.search}
        aria-label={text.search}
        onChange={({ target }) => setQuery(target.value)}
        className="mb-4"
      />
      <Table<NoteRow>
        rowKey="slug"
        className={tableClass}
        dataSource={notes.filter((note) => `${note.title} ${note.slug}`.toLowerCase().includes(wanted))}
        pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
        columns={[
          {
            title: text.heading,
            dataIndex: "title",
            render: (title: string, note) => <TitleLink href={`${notesPath}${note.slug}/`}>{title}</TitleLink>,
          },
          {
            title: text.status,
            dataIndex: "status",
            width: 124,
            filters: (["draft", "published"] as const).map((status) => ({ text: text[status], value: status })),
            onFilter: (status, note) => note.status === status,
            render: (status: Note["status"]) => <NoteStatus status={status} />,
          },
          {
            title: text.topics,
            dataIndex: "tags",
            width: 210,
            responsive: ["md"],
            filters: Object.entries(noteTags).map(([value, label]) => ({ text: label, value })),
            onFilter: (tag, note) => note.tags.includes(tag as NoteTag),
            render: (tags: NoteTag[]) => <MetaText>{tags.map((tag) => noteTags[tag]).join(", ")}</MetaText>,
          },
          {
            title: text.date,
            dataIndex: "date",
            width: 140,
            responsive: ["md"],
            render: renderDate,
            sorter: (first, second) => first.date.localeCompare(second.date),
          },
          {
            title: text.updated,
            dataIndex: "updated",
            width: 112,
            responsive: ["sm"],
            render: renderDate,
            sorter: (first, second) => first.updated.localeCompare(second.updated),
          },
        ]}
      />
    </>
  );
}
