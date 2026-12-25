"use client";
import { EditOutlined } from "@ant-design/icons";
import { Button, Empty, Flex, Switch, Tag } from "antd";
import { useState } from "react";
import type { Field } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import { fill } from "@/lib/messages";
import { limits, type SeoPage, type SeoValues, seoProblems } from "@/lib/seo";
import { SearchBox } from "./SearchBox";
import { SeoPreview } from "./SeoPreview";
import { useSidePanel } from "./SidePanel";

const { list, seo: text } = adminMessages;

const fieldsOf = ({ values, own }: SeoPage): Field[] => [
  { name: "visible", label: text.visible, value: values.visible, toggle: true },
  { name: "title", label: text.title, value: values.title, placeholder: own.title, limit: limits.title },
  {
    name: "description",
    label: text.description,
    value: values.description,
    placeholder: own.description,
    limit: limits.description,
  },
  {
    name: "shareTitle",
    label: text.shareTitle,
    value: values.shareTitle,
    placeholder: text.sameTitle,
  },
  { name: "shareText", label: text.shareText, value: values.shareText, placeholder: text.sameDescription },
  { name: "image", label: text.image, value: values.image || undefined, placeholder: own.image, from: "images" },
  { name: "imageAlt", label: text.imageAlt, value: values.imageAlt, placeholder: own.imageAlt },
];

export function SeoPages({ pages: initial }: { pages: SeoPage[] }) {
  const [pages, setPages] = useState(initial);
  const [query, setQuery] = useState("");
  const [onlyProblems, setOnlyProblems] = useState(false);
  const { openId, openPanel } = useSidePanel();

  const wanted = query.trim().toLowerCase();
  const count = pages.filter((page) => seoProblems(page).length).length;
  const shown = pages.filter(
    (page) =>
      (!onlyProblems || seoProblems(page).length) &&
      [page.name, page.path].some((part) => part.toLowerCase().includes(wanted)),
  );
  const groups = [...new Set(shown.map(({ group }) => group))];

  const edit = (page: SeoPage) =>
    openPanel({
      id: page.path,
      title: page.name,
      fields: fieldsOf(page),
      preview: (values) => <SeoPreview page={{ ...page, values: { ...page.values, ...values } }} />,
      onSave: (values) =>
        setPages((old) =>
          old.map((other) => (other.path === page.path ? { ...other, values: values as SeoValues } : other)),
        ),
    });

  return (
    <>
      <Flex wrap align="center" gap="middle">
        <SearchBox label={text.search} value={query} onChange={setQuery} />
        <label className="flex items-center gap-2 text-sm">
          <Switch size="small" checked={onlyProblems} onChange={setOnlyProblems} />
          {fill(text.onlyProblems, { count })}
        </label>
      </Flex>
      {shown.length === 0 && <Empty description={list.noMatch} image={Empty.PRESENTED_IMAGE_SIMPLE} className="mt-6" />}
      {groups.map((group) => {
        const found = shown.filter((page) => page.group === group);
        return (
          <section key={group}>
            <h3 className="pt-6 pb-2 text-sm text-muted-foreground">
              {group} ({found.length})
            </h3>
            <ul>
              {found.map((page) => (
                <li
                  key={page.path}
                  className={`-mx-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-2 ${
                    page.path === openId ? "bg-surface" : ""
                  }`}>
                  <div className={`min-w-0 flex-1 basis-60 ${page.values.visible ? "" : "opacity-50"}`}>
                    <p className="text-sm font-medium wrap-anywhere">{page.name}</p>
                    <p className="truncate font-mono text-tiny text-muted-foreground">{page.path}</p>
                  </div>
                  <Flex wrap align="center" gap={6}>
                    {!page.values.visible && <Tag className="m-0">{text.hiddenShort}</Tag>}
                    {seoProblems(page).map((problem) => (
                      <Tag key={problem} color="warning" className="m-0">
                        {problem}
                      </Tag>
                    ))}
                  </Flex>
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    aria-label={fill(list.edit, { name: page.name })}
                    onClick={() => edit(page)}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
