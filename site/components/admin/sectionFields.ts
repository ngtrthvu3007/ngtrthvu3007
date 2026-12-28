import { adminMessages } from "@/constants/adminMessages";
import type { Field, Item } from "@/types/item";
import type { Entry } from "@/types/project";
import type { ToolsDisplay } from "@/types/tools";

const { list: text } = adminMessages;

export const titleField: Field = { name: "title", label: text.title, value: "", required: true };

const displays: { value: ToolsDisplay; label: string }[] = [
  { value: "icon-label", label: text.iconLabel },
  { value: "label", label: text.labelOnly },
];
export const sectionTools = (display: ToolsDisplay = "icon-label", label = text.toolsDisplay): Field[] => [
  { name: "tools", label: text.tools, value: [], from: "tools" },
  { name: "toolsDisplay", label, value: display, options: displays },
];

export const newSection: Field[] = [titleField, { name: "text", label: text.text, value: "" }, ...sectionTools()];

// An entry as a row of a list, and back
export const withValues = ({ id, hidden, values }: Entry, fields: Field[]): Item => ({
  id,
  hidden,
  label: String(values.title ?? ""),
  fields: fields.map((field) => ({ ...field, value: values[field.name] ?? field.value })),
});
export const asEntry = ({ id, hidden, fields = [] }: Item): Entry => ({
  id,
  hidden,
  values: Object.fromEntries(fields.flatMap(({ name, value }) => (value === undefined ? [] : [[name, value]]))),
});
