"use client";
import { adminMessages } from "@/constants/adminMessages";
import type { Field } from "@/types/item";
import type { Entry } from "@/types/project";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";
import { asEntry, newSection, sectionTools, titleField, withValues } from "./sectionFields";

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
  projects: [titleField, ...sectionTools("label", text.projectToolsDisplay)],
  announcements: [titleField, { name: "count", label: text.announcementCount }, ...sectionTools()],
  writing: [titleField, { name: "count", label: text.noteCount }, ...sectionTools()],
};

const asItem = (section: Entry) => ({
  ...withValues(section, fields[section.id] ?? newSection),
  ...(section.id === "intro" && { label: text.intro }),
  fixed: section.id in fields,
});

export function HomeEditor() {
  const { home, setHome } = useDraft();

  return (
    <ItemEditor
      addLabel={list.addSection}
      newFields={newSection}
      items={home.map(asItem)}
      onChange={(update) => setHome((old) => update(old.map(asItem)).map(asEntry))}
    />
  );
}
