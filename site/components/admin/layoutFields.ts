import type { Field, Value } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import { type Block, type Kind, type Level, resizeRow, type Row, type Side } from "@/lib/layoutRows";
import { fill } from "@/lib/messages";

const { layout: text, list } = adminMessages;

const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

// What can be set for each kind of block. The others have nothing to set.
const blockFields: Partial<Record<Kind, Field[]>> = {
  logo: [{ name: "home", label: text.logoHome, toggle: true }],
  links: [
    { name: "name", label: text.linksName, hint: text.linksNameHint },
    {
      name: "direction",
      label: text.direction,
      value: "column",
      options: optionsOf({ row: text.inRow, column: text.inColumn }),
    },
  ],
  text: [
    { name: "title", label: list.title },
    { name: "text", label: list.text },
    { name: "look", label: text.look, value: "normal", options: optionsOf(text.looks) },
  ],
  contact: [
    { name: "title", label: list.title, required: true },
    { name: "lead", label: list.text },
    { name: "showForm", label: text.showForm, value: true, toggle: true, hint: text.showFormHint },
    { name: "email", label: text.email, from: "links", only: "mailto:", required: true },
  ],
  image: [
    { name: "image", label: text.kinds.image, from: "images", required: true },
    { name: "alt", label: text.imageAlt, hint: text.imageAltHint },
  ],
  notes: [
    { name: "title", label: list.title },
    { name: "count", label: text.noteCount, value: "4", required: true },
    { name: "catalog", label: list.catalog, from: "catalogs", placeholder: text.allCatalogs },
  ],
  builtWith: [{ name: "text", label: list.text, value: text.kinds.builtWith, hint: text.builtWithHint }],
};

export const fieldsOf = ({ kind, values }: Pick<Block, "kind" | "values">): Field[] =>
  blockFields[kind]?.map((field) => ({ ...field, value: values[field.name] ?? field.value })) ?? [];

export const newBlock = (kind: Kind): Block => ({
  id: crypto.randomUUID(),
  kind,
  values: Object.fromEntries((blockFields[kind] ?? []).flatMap(({ name, value }) => (value ? [[name, value]] : []))),
});

const mostColumns = Math.max(...Object.keys(text.widths).map((widths) => widths.split(":").length));

export const rowFields = ({ name, widths, sides = [], level = "top" }: Row): Field[] => [
  { name: "name", label: text.rowName, value: name, required: true },
  { name: "widths", label: text.columns, value: widths, options: optionsOf(text.widths) },
  { name: "level", label: text.level, value: level, options: optionsOf(text.levels) },
  ...Array.from({ length: mostColumns }, (_, column) => ({
    name: `side-${column}`,
    label: fill(text.side, { number: column + 1 }),
    value: sides[column] ?? "left",
    options: optionsOf(text.sides),
    when: (valueOf: (name: string) => Value) => column < String(valueOf("widths")).split(":").length,
  })),
];

export const rowFrom = (row: Row, values: Record<string, Value>): Row => {
  const next = resizeRow(row, String(values.widths));
  return {
    ...next,
    name: String(values.name),
    level: values.level as Level,
    sides: next.columns.map((_, column) => (values[`side-${column}`] ?? "left") as Side),
  };
};
