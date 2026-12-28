import type { Item, ItemsUpdate, Values } from "@/types/item";
import { moved } from "./items";

const saved = (item: Item, values: Values): Item =>
  item.fields
    ? {
        ...item,
        label: item.fixed ? item.label : String(values.title),
        fields: item.fields.map((field) => ({ ...field, value: values[field.name] })),
      }
    : { ...item, ...values };

// Every change starts from the newest items: the list can change while the panel is open
export const itemActions = (onChange: (update: ItemsUpdate) => void) => ({
  save: (item: Item, values: Values) =>
    onChange((items) =>
      items.some(({ id }) => id === item.id)
        ? items.map((old) => (old.id === item.id ? saved(old, values) : old))
        : [...items, saved(item, values)],
    ),
  remove: (id: string) => onChange((items) => items.filter((item) => item.id !== id)),
  toggle: (id: string) =>
    onChange((items) => items.map((item) => (item.id === id ? { ...item, hidden: !item.hidden } : item))),
  move: (from: number, to: number) => onChange((items) => moved(items, from, to)),
});
