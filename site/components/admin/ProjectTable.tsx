"use client";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { Button, Space, Table } from "antd";
import { useProjectOrder } from "@/hooks/useProjectOrder";
import { adminMessages } from "@/lib/adminMessages";
import type { Project } from "@/lib/content";
import { fill } from "@/lib/messages";
import { AdminHeading } from "./AdminHeading";
import { MetaText, tableClass, TitleLink } from "./tableParts";

const { common, projects: text } = adminMessages;

export function ProjectTable({ projects: initial, version }: { projects: Project[]; version: string | null }) {
  const { projects, saving, move } = useProjectOrder(initial, version);

  return (
    <>
      <AdminHeading title={text.title} lead={text.lead} />
      <Table<Project>
        rowKey="name"
        className={tableClass}
        dataSource={projects}
        pagination={false}
        columns={[
          {
            title: text.title,
            dataIndex: "name",
            render: (name: string) => <TitleLink href={`/admin/projects/${name}/`}>{name}</TitleLink>,
          },
          { title: text.summary, dataIndex: "summary", responsive: ["md"] },
          {
            title: text.stage,
            dataIndex: "stage",
            responsive: ["sm"],
            width: 150,
            render: (stage: Project["stage"]) => <MetaText>{text[stage ?? "released"]}</MetaText>,
          },
          {
            key: "order",
            width: 96,
            align: "end",
            render: (_, { name }, index) => (
              <Space size={0}>
                <Button
                  type="text"
                  icon={<ArrowUpOutlined />}
                  aria-label={fill(common.up, { name })}
                  disabled={saving || index === 0}
                  onClick={() => move(index, index - 1)}
                />
                <Button
                  type="text"
                  icon={<ArrowDownOutlined />}
                  aria-label={fill(common.down, { name })}
                  disabled={saving || index === projects.length - 1}
                  onClick={() => move(index, index + 1)}
                />
              </Space>
            ),
          },
        ]}
      />
    </>
  );
}
