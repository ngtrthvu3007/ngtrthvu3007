import type { MasterKey } from "./masterData";

export type Value = string | string[] | boolean;
// What a form holds, by the name of the field
export type Values = Record<string, Value>;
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
  // A name that is also a part of an address
  address?: boolean;
  extensions?: boolean;
  toggle?: boolean;
  day?: boolean;
  placeholder?: string;
  hint?: string;
  limit?: number;
  // Only shown while the other fields of the form allow it
  when?: (readValue: (name: string) => Value) => boolean;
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
  // Cannot be hidden or deleted
  fixed?: boolean;
  // Can be hidden, but not deleted
  kept?: boolean;
  fields?: Field[];
};

export type ItemsUpdate = (items: Item[]) => Item[];
