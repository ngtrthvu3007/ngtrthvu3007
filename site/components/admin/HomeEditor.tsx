"use client";
import type { Field, Item } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import type { HomeSection } from "@/lib/siteData";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";
import { newSection, sectionTools, titleField } from "./sectionFields";

const { home: text, list } = adminMessages;

const fields: Record<string, Field[]> = {
  intro: [
    { name: "greeting", label: text.greeting },
    { name: "say", label: text.say },
    { name: "certificates", label: text.certificates, from: "certificates" },
    { name: "who", label: text.who },
    { name: "work", label: text.work },
    ...sectionTools(),
  ],
  projects: [titleField(), ...sectionTools([], "label", text.projectToolsDisplay)],
  announcements: [titleField(), { name: "count", label: text.announcementCount }, ...sectionTools()],
  writing: [titleField(), { name: "count", label: text.noteCount }, ...sectionTools()],
};

const asItem = ({ id, hidden, values }: HomeSection): Item => ({
  id,
  hidden,
  label: id === "intro" ? text.intro : String(values.title),
  fixed: id in fields,
  fields: (fields[id] ?? newSection).map((field) => ({ ...field, value: values[field.name] })),
});
const asSection = ({ id, hidden, fields = [] }: Item): HomeSection => ({
  id,
  hidden,
  values: Object.fromEntries(fields.flatMap(({ name, value }) => (value === undefined ? [] : [[name, value]]))),
});

export function HomeEditor() {
  const { home, setHome } = useDraft();

  return (
    <ItemEditor
      addLabel={list.addSection}
      newFields={newSection}
      items={home.map(asItem)}
      onChange={(update) => setHome((old) => update(old.map(asItem)).map(asSection))}
    />
  );
}
