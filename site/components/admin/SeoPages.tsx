"use client";
import { Empty, Flex, Switch, Tag } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { limits } from "@/constants/seo";
import type { Field } from "@/types/item";
import type { SeoNote, SeoPage, SeoText, SeoValues } from "@/types/seo";
import { withoutHidden } from "@/utils/items";
import { seoPages, seoProblems, withSavedSeo } from "@/utils/seo";
import { fillText, matchesQuery } from "@/utils/text";
import { useDraft } from "./DraftProvider";
import { EditButton } from "./EditButton";
import { SearchBox } from "./SearchBox";

const { list, seo: text } = adminMessages;

// An empty field shows what the page uses instead
export function seoFields(values: SeoValues, fallback: Partial<SeoText>): Field[] {
  return [
    { name: "visible", label: text.visible, value: values.visible, toggle: true },
    {
      name: "title",
      label: text.title,
      value: values.title,
      placeholder: fallback.title,
      limit: limits.title,
    },
    {
      name: "description",
      label: text.description,
      value: values.description,
      placeholder: fallback.description,
      limit: limits.description,
    },
    { name: "shareTitle", label: text.shareTitle, value: values.shareTitle, placeholder: text.sameTitle },
    { name: "shareText", label: text.shareText, value: values.shareText, placeholder: text.sameDescription },
    {
      name: "image",
      label: text.image,
      value: values.image || undefined,
      placeholder: fallback.image,
      from: "images",
    },
    { name: "imageAlt", label: text.imageAlt, value: values.imageAlt, placeholder: fallback.imageAlt },
  ];
}

type CheckedPage = SeoPage & { problems: string[] };

function PageRow({ page }: { page: CheckedPage }) {
  const { visible } = page.values;

  return (
    <li className="row-line -mx-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2">
      <div className={`min-w-0 flex-1 basis-60 ${visible ? "" : "opacity-50"}`}>
        <p className="text-sm font-medium wrap-anywhere">{page.name}</p>
        <p className="truncate font-mono text-tiny text-muted-foreground">{page.path}</p>
      </div>
      <Flex wrap align="center" gap={6}>
        {!visible && <Tag className="m-0">{text.hiddenShort}</Tag>}
        {page.problems.map((problem) => (
          <Tag key={problem} color="warning" className="m-0">
            {problem}
          </Tag>
        ))}
      </Flex>
      <EditButton name={page.name} href={page.href} />
    </li>
  );
}

function PageGroup({ name, pages }: { name: string; pages: CheckedPage[] }) {
  return (
    <section>
      <h3 className="pt-6 pb-2 text-sm text-muted-foreground">
        {name} ({pages.length})
      </h3>
      <ul>
        {pages.map((page) => (
          <PageRow key={page.path} page={page} />
        ))}
      </ul>
    </section>
  );
}

export function SeoPages({ notes }: { notes: SeoNote[] }) {
  const { seo, projects, pages: sitePages } = useDraft();
  const [query, setQuery] = useState("");
  const [onlyProblems, setOnlyProblems] = useState(false);

  const pages = seoPages(notes, withoutHidden(projects), withoutHidden(sitePages)).map((page) =>
    withSavedSeo(page, seo),
  );
  const checkedPages = pages.map((page) => ({ ...page, problems: seoProblems(page, pages, seo.site) }));
  const problemPages = checkedPages.filter(({ problems }) => problems.length > 0);

  const listed = onlyProblems ? problemPages : checkedPages;
  const foundPages = listed.filter(({ name, path }) => matchesQuery(query, [name, path]));
  const groups = Array.from(Map.groupBy(foundPages, ({ group }) => group));

  return (
    <>
      <Flex wrap align="center" gap="middle">
        <SearchBox label={text.search} value={query} onChange={setQuery} />
        <label className="flex items-center gap-2 text-sm">
          <Switch size="small" checked={onlyProblems} onChange={setOnlyProblems} />
          {fillText(text.onlyProblems, { count: problemPages.length })}
        </label>
      </Flex>
      {foundPages.length === 0 && (
        <Empty description={list.noMatch} image={Empty.PRESENTED_IMAGE_SIMPLE} className="mt-6" />
      )}
      {groups.map(([name, groupPages]) => (
        <PageGroup key={name} name={name} pages={groupPages} />
      ))}
    </>
  );
}
