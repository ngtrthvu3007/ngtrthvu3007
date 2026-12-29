"use client";
import { Select } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { useCatalogs } from "@/hooks/admin";
import type { Item } from "@/types/item";
import { useDraft } from "./DraftProvider";

const { list: text, notes: notesText } = adminMessages;

const noCatalog = "none";

function toOption({ id, label }: Pick<Item, "id" | "label">) {
  return { value: id, label };
}

type TopicSelectProps = { id?: string; value?: string[]; onChange?: (value: string[]) => void };

// A note belongs to one catalog: the one of its topics. Another catalog starts with no topics chosen.
export function TopicSelect({ value = [], onChange, ...control }: TopicSelectProps) {
  const { items: topics } = useDraft().master.topics;
  const { groupByCatalog, catalogOf } = useCatalogs();

  const groups = groupByCatalog(topics).filter(({ id, items }) => id || items.length > 0);
  const catalogs = groups.map(({ id = noCatalog, label, items }) => ({ id, label, items }));
  const onlyCatalog = catalogs.length === 1 ? catalogs[0]?.id : undefined;
  const [picked, setPicked] = useState(onlyCatalog);

  const chosenTopic = topics.find(({ id }) => value.includes(id));
  const current = chosenTopic ? (catalogOf(chosenTopic) ?? noCatalog) : picked;
  const currentTopics = catalogs.find(({ id }) => id === current)?.items ?? [];

  const change = (catalog: string | undefined, chosen: string[]) => {
    setPicked(catalog);
    onChange?.(chosen);
  };

  const topicLabel = (id: unknown) => {
    const topic = topics.find((other) => other.id === id);

    return topic?.label ?? text.deleted;
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
      <Select
        aria-label={text.catalog}
        placeholder={notesText.chooseCatalog}
        value={current}
        options={catalogs.map(toOption)}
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
        options={currentTopics.map(toOption)}
        labelRender={(chosen) => topicLabel(chosen.value)}
        onChange={(chosen: string[]) => change(current, chosen)}
      />
    </div>
  );
}
