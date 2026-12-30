import type { Field, Item, ItemsUpdate, Values } from "@/types/item";

export function withoutHidden<Part extends { hidden?: boolean }>(parts: Part[]) {
  return parts.filter(({ hidden }) => !hidden);
}

export function moveItem<Part>(items: Part[], from: number, to: number) {
  const item = items[from];

  if (item === undefined) return items;

  const others = items.toSpliced(from, 1);

  return others.toSpliced(to, 0, item);
}

export function indexById<Part extends { id: string }>(items: Part[]) {
  return new Map(items.map((item) => [item.id, item]));
}

// In the order of the ids. An id whose item was deleted is left out.
export function findByIds<Part extends { id: string }>(items: Part[], ids: string[]) {
  const itemsById = indexById(items);

  return ids.map((id) => itemsById.get(id)).filter((item) => item !== undefined);
}

// Some items have a form of their own, and keep what was typed inside its fields
function fillItem(item: Item, values: Values): Item {
  if (!item.fields) {
    return { ...item, ...values };
  }

  const label = String(values.title);
  const fields = item.fields.map((field) => ({ ...field, value: values[field.name] }));

  return { ...item, label, fields };
}

export function itemValues(fields: Field[] = []) {
  const values: Values = {};

  for (const { name, value } of fields) {
    if (value !== undefined) values[name] = value;
  }

  return values;
}

function changeItem(items: Item[], id: string, change: (item: Item) => Item) {
  return items.map((item) => (item.id === id ? change(item) : item));
}

function saveItem(items: Item[], item: Item, values: Values) {
  const isNew = items.every(({ id }) => id !== item.id);

  if (isNew) {
    return items.concat(fillItem(item, values));
  }

  return changeItem(items, item.id, (current) => fillItem(current, values));
}

function removeItem(items: Item[], id: string) {
  return items.filter((item) => item.id !== id);
}

function toggleItem(items: Item[], id: string) {
  return changeItem(items, id, (item) => ({ ...item, hidden: !item.hidden }));
}

// Every change starts from the newest items: the list can change while the panel is open
export function itemActions(onChange: (update: ItemsUpdate) => void) {
  const save = (item: Item, values: Values) => {
    onChange((items) => saveItem(items, item, values));
  };

  const remove = (id: string) => {
    onChange((items) => removeItem(items, id));
  };

  const toggle = (id: string) => {
    onChange((items) => toggleItem(items, id));
  };

  const move = (from: number, to: number) => {
    onChange((items) => moveItem(items, from, to));
  };

  return { save, remove, toggle, move };
}
