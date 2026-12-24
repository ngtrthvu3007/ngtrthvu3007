"use client";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Col, Row, Statistic, Table } from "antd";
import { notesPath } from "@/hooks/useNoteEditor";
import { adminMessages } from "@/lib/adminMessages";
import { AdminHeading } from "./AdminHeading";
import { AdminSection } from "./AdminSection";
import { NoteStatus } from "./NoteStatus";
import type { NoteRow } from "./NoteTable";
import { MetaText, tableClass, TitleLink } from "./tableParts";

type OverviewProps = { counts: { label: string; value: number; path: string }[]; recent: NoteRow[] };

const { notes, overview: text } = adminMessages;

export function Overview({ counts, recent }: OverviewProps) {
  return (
    <>
      <AdminHeading title={text.title}>
        <Button type="primary" href={`${notesPath}new/`} icon={<PlusOutlined />}>
          {notes.add}
        </Button>
      </AdminHeading>
      <Row className="mb-12 border-y border-border">
        {counts.map(({ label, value, path }) => (
          <Col key={label} xs={12} md={6} className="group border-border md:not-first:border-s md:not-first:ps-6">
            <a href={path} className="block py-5">
              <Statistic
                title={label}
                value={value}
                classNames={{
                  title:
                    "font-mono underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-foreground",
                  content: "font-medium tracking-tight",
                }}
              />
            </a>
          </Col>
        ))}
      </Row>
      <AdminSection title={text.recent}>
        <Table<NoteRow>
          rowKey="slug"
          showHeader={false}
          pagination={false}
          className={`-mt-5 ${tableClass}`}
          dataSource={recent}
          columns={[
            {
              dataIndex: "title",
              render: (title: string, note) => <TitleLink href={`${notesPath}${note.slug}/`}>{title}</TitleLink>,
            },
            { dataIndex: "status", width: 130, responsive: ["sm"], render: (status) => <NoteStatus status={status} /> },
            { dataIndex: "updated", width: 100, align: "end", render: (date) => <MetaText>{date}</MetaText> },
          ]}
        />
      </AdminSection>
    </>
  );
}
