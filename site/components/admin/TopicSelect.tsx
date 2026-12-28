"use client";
import { Select } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { useCatalogs } from "@/hooks/admin";
import { useDraft } from "./DraftProvider";

const { list: text, notes: notesText } = adminMessages;

const noCatalog = "none";

type TopicSelectProps = { id?: string; value?: string[]; onChange?: (value: string[]) => void };

// A note belongs to one catalog: the one of its topics. Another catalog starts with no topics chosen.
export function TopicSelect({ value = [], onChange, ...control }: TopicSelectProps) {
  const { items } = useDraft().master.topics;
  const { byCatalog, catalogOf } = useCatalogs();
  const catalogs = byCatalog(items)
    .filter(({ id, items: found }) => id || found.length)
    .map(({ id = noCatalog, ...catalog }) => ({ id, ...catalog }));
  const [picked, setPicked] = useState(catalogs.length === 1 ? catalogs[0]?.id : undefined);

  const first = items.find(({ id }) => value.includes(id));
  const current = first ? (catalogOf(first) ?? noCatalog) : picked;
  const topics = catalogs.find(({ id }) => id === current)?.items ?? [];
  const change = (catalog: string | undefined, chosen: string[]) => {
    setPicked(catalog);
    onChange?.(chosen);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
      <Select
        aria-label={text.catalog}
        placeholder={notesText.chooseCatalog}
        value={current}
        options={catalogs.map(({ id, label }) => ({ value: id, label }))}
        onChange={(catalog) => change(catalog, [])}
      />
      <Select
        {...control}
        mode="multiple"
        disabled={!current}
        showSearch={{ optionFilterProp: "label" }}
        placeholder={notesText.chooseTopics}
        notFoundContent={notesText.noTopics}
        value={value}
        options={topics.map(({ id, label }) => ({ value: id, label }))}
        labelRender={({ value: id }) => items.find((topic) => topic.id === id)?.label ?? text.deleted}
        onChange={(chosen: string[]) => change(current, chosen)}
      />
    </div>
  );
}
