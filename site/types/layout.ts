import type { adminMessages } from "@/constants/adminMessages";
import type { Item, Values } from "./item";

type LayoutKind = "content" | "logo" | "links" | "text" | "contact" | "image" | "notes" | "builtWith";
// These are only for the pages themselves, not for the parts around them
type PageKind = "title" | "article" | "section" | "intro" | "projects" | "announcements" | "writing" | "allNotes";
export type Kind = LayoutKind | PageKind;
export type PickedLink = Pick<Item, "id" | "hidden">;
export type Block = {
  id: string;
  kind: Kind;
  values: Values;
  links?: PickedLink[];
  hidden?: boolean;
};
export type Side = "left" | "center" | "right";
export type Level = "top" | "center" | "bottom" | "baseline";
export type Widths = keyof typeof adminMessages.layout.widths;
// The widths are shares, like "2:1:1", or auto: as wide as what is in it. One column, and one side, for each.
export type Row = {
  id: string;
  name: string;
  widths: Widths;
  sides?: Side[];
  level?: Level;
  hidden?: boolean;
  columns: Block[][];
};
