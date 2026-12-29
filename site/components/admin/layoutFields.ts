import { adminMessages } from "@/constants/adminMessages";
import type { Field, Value, Values } from "@/types/item";
import type { Block, Kind, Row, Side } from "@/types/layout";
import type { ToolsDisplay } from "@/types/tools";
import { columnCount, resizeRow } from "@/utils/layout";
import { keysOf, pickKnown, toOptions } from "@/utils/object";
import { fillText } from "@/utils/text";

const { layout: text, list, pages: pageText } = adminMessages;

const displays: { value: ToolsDisplay; label: string }[] = [
  { value: "icon-label", label: list.iconLabel },
  { value: "label", label: list.labelOnly },
];

export const titleField: Field = { name: "title", label: list.title, value: "", required: true };
const toolsField: Field = { name: "tools", label: list.tools, value: [], from: "tools" };
const toolsDisplayField: Field = {
  name: "toolsDisplay",
  label: list.toolsDisplay,
  value: "icon-label",
  options: displays,
};
const projectToolsDisplayField: Field = {
  name: "toolsDisplay",
  label: pageText.projectToolsDisplay,
  value: "label",
  options: displays,
};
const noteCountField: Field = { name: "count", label: text.noteCount, value: "4", required: true };

// What can be set for each kind of block. The others have nothing to set.
const fieldsByKind: Partial<Record<Kind, Field[]>> = {
  logo: [{ name: "home", label: text.logoHome, toggle: true }],
  links: [
    { name: "name", label: text.linksName, hint: text.linksNameHint },
    {
      name: "direction",
      label: text.direction,
      value: "column",
      options: toOptions({ row: text.inRow, column: text.inColumn }),
    },
  ],
  text: [
    { name: "title", label: list.title },
    { name: "text", label: list.text },
    { name: "look", label: text.look, value: "normal", options: toOptions(text.looks) },
  ],
  contact: [
    titleField,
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
    noteCountField,
    { name: "catalog", label: list.catalog, from: "catalogs", placeholder: text.allCatalogs },
  ],
  builtWith: [{ name: "text", label: list.text, value: text.kinds.builtWith, hint: text.builtWithHint }],
  title: [
    titleField,
    { name: "text", label: list.text, hint: pageText.countHint },
    { name: "feed", label: pageText.feed, toggle: true },
  ],
  section: [titleField, { name: "text", label: list.text }, toolsField, toolsDisplayField],
  intro: [
    { name: "greeting", label: pageText.greeting, required: true },
    { name: "say", label: pageText.say },
    { name: "certificates", label: pageText.certificates, value: [], from: "certificates" },
    { name: "who", label: pageText.who },
    { name: "work", label: pageText.work },
    toolsField,
    toolsDisplayField,
  ],
  projects: [titleField, toolsField, projectToolsDisplayField],
  announcements: [
    titleField,
    { name: "count", label: pageText.announcementCount, value: "5", required: true },
    toolsField,
    toolsDisplayField,
  ],
  writing: [titleField, noteCountField, toolsField, toolsDisplayField],
};

export function blockFields({ kind, values }: Block): Field[] {
  const fields = fieldsByKind[kind] ?? [];

  return fields.map((field) => ({ ...field, value: values[field.name] ?? field.value }));
}

export function newBlock(kind: Kind): Block {
  const values: Values = {};

  for (const { name, value } of fieldsByKind[kind] ?? []) {
    if (value) values[name] = value;
  }

  return { id: crypto.randomUUID(), kind, values };
}

const mostColumns = Math.max(...keysOf(text.widths).map(columnCount));

function sideName(column: number) {
  return `side-${column}`;
}

function sideField(column: number, side: Side = "left"): Field {
  const hasColumn = (readValue: (name: string) => Value) => column < columnCount(String(readValue("widths")));

  return {
    name: sideName(column),
    label: fillText(text.side, { number: column + 1 }),
    value: side,
    options: toOptions(text.sides),
    when: hasColumn,
  };
}

export function rowFields({ name, widths, sides = [], level = "top" }: Row): Field[] {
  const fields: Field[] = [
    { name: "name", label: text.rowName, value: name, required: true },
    { name: "widths", label: text.columns, value: widths, options: toOptions(text.widths) },
    { name: "level", label: text.level, value: level, options: toOptions(text.levels) },
  ];
  const sideFields = Array.from({ length: mostColumns }, (_, column) => sideField(column, sides[column]));

  return fields.concat(sideFields);
}

export function fillRow(row: Row, values: Values): Row {
  const widths = pickKnown(values.widths, text.widths, row.widths);
  const resized = resizeRow(row, widths);

  return {
    ...resized,
    name: String(values.name),
    level: pickKnown(values.level, text.levels, "top"),
    sides: resized.columns.map((_, column) => pickKnown(values[sideName(column)], text.sides, "left")),
  };
}
