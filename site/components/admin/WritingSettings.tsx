"use client";
import { adminMessages } from "@/constants/adminMessages";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";

const { notes: text } = adminMessages;

const sorts = Object.entries(text.sorts).map(([value, label]) => ({ value, label }));

export function WritingSettings() {
  const { writing, setWriting } = useDraft();

  return (
    <AdminSection title={text.list}>
      <p className="mb-5 text-sm text-muted-foreground">{text.listHint}</p>
      <Fields
        fields={[
          { name: "search", label: text.showSearch, value: writing.search, toggle: true },
          { name: "filter", label: text.showFilter, value: writing.filter, toggle: true },
          { name: "sorter", label: text.showSorter, value: writing.sorter, toggle: true },
          { name: "sort", label: text.sort, value: writing.sort, options: sorts },
          { name: "pageSize", label: text.pageSize, value: writing.pageSize, required: true },
        ]}
        onChange={(values) => setWriting((old) => ({ ...old, ...values }))}
      />
    </AdminSection>
  );
}
