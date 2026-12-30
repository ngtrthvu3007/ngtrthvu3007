import type { Item } from "./item";
import type { SeoValues } from "./seo";
import type { NoteSort, SaveResult, WritingSettings } from "./site";

// The address in the admin now, and the version the edit started from. Both are missing for a new note.
export type NoteOrigin = { slug?: string; etag?: string };

export type NoteData = {
  title: string;
  summary: string;
  date: string;
  updated: string;
  minutes: number;
  // Ids of topics in master data
  tags: string[];
  related: string[];
  pinned?: boolean;
  body: string;
  seo: SeoValues;
};
export type Note = NoteData & { slug: string };
// One file for each note. A note that is changed after it was published has both. A deleted one has neither.
export type NoteFile = { draft?: NoteData; live?: NoteData };
// A note in the editor: the slug is what was typed for it, the etag the version the edits started from
export type NoteWork = { note: NoteData; slug: string; etag?: string };
// The note as it is in S3 after a save
export type NoteResult = SaveResult & { file?: NoteFile };
export type NoteStatus = "live" | "changed" | "draft";
export type OpenedNote = NoteOrigin & { note: NoteData; status: NoteStatus };

export type Topic = { key: string; label: string; catalog?: string };
export type PlainNote = Pick<Note, "slug" | "title" | "date" | "summary" | "minutes" | "pinned" | "tags">;
export type NoteSummary = Omit<PlainNote, "tags"> & { topics: Topic[] };

// What the list on the Writing page shows
export type NoteView = { query: string; tag: string; catalog: string; sort: NoteSort; page: number };
export type NoteListData = {
  notes: NoteSummary[];
  topics: Topic[];
  catalogs: { value: string; label: string }[];
  settings: WritingSettings;
};

export type Topics = { topics: { items: Item[] } };

export type Drawing = { code: string; label: string; caption: string };

export type SavedNote = NoteFile & { etag?: string };
export type NamedNote = [slug: string, note: SavedNote];
