import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { isNoteTag } from "@/constants/noteTags";
import { patterns } from "@/constants/patterns";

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

  const description = fields.description || summary;

  return {
    slug,
    title,
    summary,
    description,
    shareText: fields.shareText || description,
    image: fields.image || `/img/og/${slug}.jpg`,
    date,
    updated,
    minutes: Number(fields.minutes) || countMinutes(body),
    tags,
    related: list(fields.related),
    body: body.trim(),
  };
}

export type Note = ReturnType<typeof parseNote>;

export async function readNotes(): Promise<Note[]> {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".html"));
  const notes = await Promise.all(
    files.map(async (file) => parseNote(basename(file, ".html"), await readFile(join(folder, file), "utf8"))),
  );
  return notes.toSorted((first, second) => second.date.localeCompare(first.date));
}
