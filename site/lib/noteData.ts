import type { Item } from "@/hooks/useItemList";
import type { SeoValues } from "./seo";
import { isRecord } from "./siteCheck";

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
export type NoteStatus = "live" | "changed" | "draft";

export const statusOf = ({ draft, live }: NoteFile): NoteStatus => {
  if (!live) return "draft";
  return draft ? "changed" : "live";
};

export type Topic = { key: string; label: string; catalog?: string };
export type PlainNote = Pick<Note, "slug" | "title" | "date" | "summary" | "minutes" | "pinned" | "tags">;
export type NoteSummary = Omit<PlainNote, "tags"> & { topics: Topic[] };

type Topics = { topics: { items: Item[] } };
export const topicsIn = ({ topics }: Topics, ids: string[]): Topic[] =>
  ids.flatMap((id) =>
    topics.items
      .filter((topic) => topic.id === id)
      .map(({ label, detail, catalog }) => ({ key: detail || id, label, catalog })),
  );

export const plainNote = ({ slug, title, date, summary, minutes, pinned, tags }: Note): PlainNote => ({
  slug,
  title,
  date,
  summary,
  minutes,
  pinned,
  tags,
});
export const summaryOf = ({ tags, ...note }: PlainNote, master: Topics): NoteSummary => ({
  ...note,
  topics: topicsIn(master, tags),
});

const isDay = (value: string) =>
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

const areTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export function isNoteData(value: unknown): value is NoteData {
  if (!isRecord(value)) return false;
  const { title, summary, date, body, tags, related, seo } = value;
  return (
    [title, summary, date, body].every((text) => typeof text === "string") &&
    areTexts(tags) &&
    areTexts(related) &&
    isRecord(seo) &&
    Object.entries(seo).every(([key, part]) => typeof part === (key === "visible" ? "boolean" : "string"))
  );
}

// A draft only needs a title. Visitors need the rest too.
export const canPublish = ({ title, summary, date, body, tags }: NoteData) =>
  [title, summary, body].every((text) => text.trim() !== "") && isDay(date) && tags.length > 0;
