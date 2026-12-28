import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { cache } from "react";
import { patterns } from "@/constants/patterns";
import type { Note, NoteData, NoteFile } from "./noteData";
import { bucket, s3 } from "./s3";
import { emptySeo } from "./seo";
import { read, write } from "./siteStore";

const folder = join(process.cwd(), "content/notes");
const prefix = "content/notes/";
const wordsPerMinute = 200;

const list = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
export const countMinutes = (body: string) => {
  const words = body.replace(patterns.svgOrTag, " ").split(patterns.whitespace).filter(Boolean);
  return Math.max(1, Math.round(words.length / wordsPerMinute));
};

// The notes that came with the code: how each one starts, until it is saved from the admin
function parseNote(slug: string, source: string): NoteData {
  const [, head = "", body = ""] = source.match(patterns.noteFile) ?? [];
  const fields: Record<string, string | undefined> = Object.fromEntries(
    head.split(patterns.lineBreak).map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  const { title = "", summary = "", date = "" } = fields;

  return {
    title,
    summary,
    date,
    updated: fields.updated || date,
    minutes: Number(fields.minutes) || countMinutes(body),
    tags: list(fields.tags),
    related: list(fields.related),
    body: body.trim(),
    seo: {
      ...emptySeo,
      description: fields.description ?? "",
      shareText: fields.shareText ?? "",
      image: fields.image || `/img/og/${slug}.jpg`,
    },
  };
}

const readOriginals = async () => {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".html"));
  return Promise.all(
    files.map(async (file) => {
      const slug = basename(file, ".html");
      return [slug, { live: parseNote(slug, await readFile(join(folder, file), "utf8")) }] as const;
    }),
  );
};

// ponytail: reads every saved note, and only the first 1000. One list of summaries in S3 once that gets slow.
async function readSaved() {
  if (!bucket) return [];
  const { Contents = [] } = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix }));
  return Promise.all(
    Contents.map(async ({ Key = "" }) => {
      const saved = await read(Key);
      const file: NoteFile = saved ? JSON.parse(saved.json) : {};
      return [basename(Key, ".json"), { ...file, etag: saved?.etag }] as const;
    }),
  );
}

type SavedNote = NoteFile & { etag?: string };

// A saved note replaces the one that came with the code. As with the site data, only next dev goes on without S3.
export const readNoteFiles = cache(async (): Promise<Map<string, SavedNote>> => {
  const saved = await readSaved().catch((error) => {
    if (process.env.NODE_ENV !== "development") throw error;
    console.warn("The original notes are shown, S3 did not answer:", error instanceof Error ? error.name : error);
    return [];
  });
  return new Map<string, SavedNote>([...(await readOriginals()), ...saved]);
});

export const writeNote = (slug: string, file: NoteFile, etag?: string) =>
  write(`${prefix}${slug}.json`, JSON.stringify(file), etag);

// What visitors see, the newest first
export async function readNotes(): Promise<Note[]> {
  const files = await readNoteFiles();
  return [...files]
    .flatMap(([slug, { live }]) => (live ? [{ ...live, slug }] : []))
    .toSorted((first, second) => second.date.localeCompare(first.date));
}
