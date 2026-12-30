import type { NamedNote } from "./note";
import type { DraftState } from "./site";

// What the admin needs before it can show anything. The texts of the notes are left out: they are large and come later.
export type AdminStart = DraftState & {
  notes: NamedNote[];
  cvDay?: string;
  // Search engines may show this copy of the site
  live: boolean;
};
