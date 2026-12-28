import { patterns } from "@/constants/patterns";
import type { Note, NoteFile, NoteStatus, NoteSummary, PlainNote, Topic, Topics } from "@/types/note";
import { pickByIds } from "./items";

const wordsPerMinute = 200;

export const statusOf = ({ draft, live }: NoteFile): NoteStatus => {
  if (!live) return "draft";
  return draft ? "changed" : "live";
};

export const topicsIn = ({ topics }: Topics, ids: string[]): Topic[] =>
  pickByIds(topics.items, ids).map(({ id, label, detail, catalog }) => ({ key: detail || id, label, catalog }));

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

export const countMinutes = (body: string) => {
  const words = body.replace(patterns.svgOrTag, " ").split(patterns.whitespace).filter(Boolean);
  return Math.max(1, Math.round(words.length / wordsPerMinute));
};
