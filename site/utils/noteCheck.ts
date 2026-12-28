import type { NoteData } from "@/types/note";
import { areTexts, isFilled, isRecord, isText } from "./check";
import { isDay } from "./day";

const isNoteSeo = (value: unknown) =>
  isRecord(value) &&
  Object.entries(value).every(([key, part]) => typeof part === (key === "visible" ? "boolean" : "string"));

export const isNoteData = (value: unknown): value is NoteData =>
  isRecord(value) &&
  [value.title, value.summary, value.date, value.body].every(isText) &&
  areTexts(value.tags) &&
  areTexts(value.related) &&
  isNoteSeo(value.seo);

// A draft only needs a title. Visitors need the rest too.
export const canPublish = ({ title, summary, date, body, tags }: NoteData) =>
  [title, summary, body].every(isFilled) && isDay(date) && tags.length > 0;
