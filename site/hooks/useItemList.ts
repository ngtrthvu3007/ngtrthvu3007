import type { MasterKey } from "@/lib/masterData";

export type Value = string | string[] | boolean;
export type Field = {
  name: string;
  label: string;
  value?: Value;
  from?: MasterKey;
  only?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  taken?: string[];
  svg?: boolean;
  link?: boolean;
  extensions?: boolean;
  toggle?: boolean;
  day?: boolean;
  placeholder?: string;
  hint?: string;
  limit?: number;
  // Only shown while the other fields of the form allow it
  when?: (valueOf: (name: string) => Value) => boolean;
};
export type Detail = Pick<Field, "label" | "required" | "link">;
export type Item = {
  id: string;
  label: string;
  short?: string;
  detail?: string;
  icon?: string;
  picture?: string;
  file?: string;
  bytes?: number;
  external?: boolean;
  version?: string;
  extensions?: string[];
  catalog?: string;
  href?: string;
  hidden?: boolean;
  fixed?: boolean;
  fields?: Field[];
};

export type ItemsUpdate = (items: Item[]) => Item[];

const saved = (item: Item, values: Record<string, Value>): Item =>
  item.fields
    ? {
        ...item,
        label: item.fixed ? item.label : String(values.title),
        fields: item.fields.map((field) => ({ ...field, value: values[field.name] })),
      }
    : { ...item, ...values };

// Every change starts from the newest items: the list can change while the panel is open
export const useItemList = (onChange: (update: ItemsUpdate) => void) => ({
  save: (item: Item, values: Record<string, Value>) =>
    onChange((items) =>
      items.some(({ id }) => id === item.id)
        ? items.map((old) => (old.id === item.id ? saved(old, values) : old))
        : [...items, saved(item, values)],
    ),
  remove: (id: string) => onChange((items) => items.filter((item) => item.id !== id)),
  toggle: (id: string) =>
    onChange((items) => items.map((item) => (item.id === id ? { ...item, hidden: !item.hidden } : item))),
  move: (from: number, to: number) => onChange((items) => items.toSpliced(from, 1).toSpliced(to, 0, items[from])),
});
