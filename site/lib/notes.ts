import "server-only";
import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { cache } from "react";
import { isNoteTag, type NoteTag } from "@/constants/noteTags";
import { patterns } from "@/constants/patterns";
import type { NoteFormat } from "./markdown";
import { listObjects, readJson } from "./storage";

export type StoredNote = {
  title: string;
  summary: string;
  description?: string;
  shareText?: string;
  image?: string;
  date: string;
  updated: string;
  minutes?: number;
  tags: NoteTag[];
  related: string[];
  body: string;
  format: NoteFormat;
  status: "draft" | "published";
};

const storedFolder = "content/notes/";
export const noteKey = (slug: string) => `${storedFolder}${slug}.json`;

const folder = join(process.cwd(), "content/notes");
const wordsPerMinute = 200;

const list = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
const isDate = (value: string) =>
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

const countMinutes = (body: string) => {
  const words = body.replace(patterns.svgOrTag, " ").split(patterns.whitespace).filter(Boolean);
  return Math.max(1, Math.round(words.length / wordsPerMinute));
};

const completeNote = (slug: string, note: StoredNote, version: string | null) => {
  const description = note.description || note.summary;
  return {
    ...note,
    slug,
    version,
    description,
    shareText: note.shareText || description,
    image: note.image || "/img/og.jpg",
    minutes: note.minutes || countMinutes(note.body),
  };
};

export type Note = ReturnType<typeof completeNote>;

function parseNote(slug: string, source: string) {
  const [, head = "", body = ""] = source.match(patterns.noteFile) ?? [];
  const fields: Record<string, string | undefined> = Object.fromEntries(
    head.split(patterns.lineBreak).map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  const { title, summary, date = "" } = fields;
  const updated = fields.updated || date;
  const tags = list(fields.tags);
  const problem = (text: string) => new Error(`content/notes/${slug}.html: ${text}`);

  if (!title || !summary || !body.trim()) throw problem("title, summary and the text are required");
  if (!isDate(date) || !isDate(updated)) throw problem("date and updated must look like 2026-12-24");
  if (!tags.length || !tags.every(isNoteTag)) throw problem(`unknown or missing tags: ${tags.join(", ")}`);

  return completeNote(
    slug,
    {
      title,
      summary,
      description: fields.description,
      shareText: fields.shareText,
      image: fields.image || `/img/og/${slug}.jpg`,
      date,
      updated,
      minutes: Number(fields.minutes),
      tags,
      related: list(fields.related),
      body: body.trim(),
      format: "html",
      status: "published",
    },
    null,
  );
}

async function readNoteFiles() {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".html"));
  return Promise.all(
    files.map(async (file) => parseNote(basename(file, ".html"), await readFile(join(folder, file), "utf8"))),
  );
}

async function readStoredNotes() {
  const objects = await listObjects(storedFolder);
  const notes = await Promise.all(
    objects.map(async ({ Key = "" }) => {
      const stored = await readJson<StoredNote>(Key);
      return stored && completeNote(basename(Key, ".json"), stored.value, stored.version);
    }),
  );
  return notes.filter((note) => note !== null);
}

export const hasNoteFile = async (slug: string) => (await readdir(folder)).includes(`${slug}.html`);

export const readAllNotes = cache(async () => {
  const [files, stored] = await Promise.all([readNoteFiles(), readStoredNotes()]);
  const notes = new Map([...files, ...stored].map((note) => [note.slug, note]));
  return [...notes.values()].toSorted((first, second) =>
    (second.date || second.updated).localeCompare(first.date || first.updated),
  );
});

export const readNotes = async () => (await readAllNotes()).filter((note) => note.status === "published");
