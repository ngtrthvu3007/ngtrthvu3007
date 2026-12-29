import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { cache } from "react";
import { patterns } from "@/constants/patterns";
import { emptySeo } from "@/constants/seo";
import type { Note, NoteData, NoteFile, SavedNote } from "@/types/note";
import { countMinutes } from "@/utils/note";
import { splitText } from "@/utils/text";
import { bucket, ignoreInDev, s3 } from "./s3";
import { readJson, writeJson } from "./siteStore";

const folder = join(process.cwd(), "content/notes");
const prefix = "content/notes/";

type NamedNote = [slug: string, note: SavedNote];

// "title: What's new" becomes ["title", "What's new"]
function parseField(line: string) {
  const colon = line.indexOf(":");
  const name = line.slice(0, colon).trim();
  const value = line.slice(colon + 1).trim();

  return [name, value];
}

function parseNote(slug: string, source: string): NoteData {
  const [, head = "", body = ""] = source.match(patterns.noteFile) ?? [];
  const lines = head.split(patterns.lineBreak);
  const fields: Record<string, string | undefined> = Object.fromEntries(lines.map(parseField));
  const { title = "", summary = "", date = "" } = fields;

  return {
    title,
    summary,
    date,
    updated: fields.updated || date,
    minutes: Number(fields.minutes) || countMinutes(body),
    tags: splitText(fields.tags ?? "", ","),
    related: splitText(fields.related ?? "", ","),
    body: body.trim(),
    seo: {
      ...emptySeo,
      description: fields.description ?? "",
      shareText: fields.shareText ?? "",
      image: fields.image || `/img/og/${slug}.jpg`,
    },
  };
}

async function readOriginal(file: string): Promise<NamedNote> {
  const slug = basename(file, ".html");
  const source = await readFile(join(folder, file), "utf8");

  return [slug, { live: parseNote(slug, source) }];
}

// The notes that came with the code: how each one starts, until it is saved from the admin
async function readOriginals() {
  const files = await readdir(folder);
  const notes = files.filter((file) => file.endsWith(".html"));

  return Promise.all(notes.map(readOriginal));
}

async function readSavedNote(key: string): Promise<NamedNote> {
  const slug = basename(key, ".json");
  const saved = await readJson(key);
  const file: NoteFile = saved ? JSON.parse(saved.json) : {};

  return [slug, { ...file, etag: saved?.etag }];
}

// ponytail: reads every saved note, and only the first 1000. One list of summaries in S3 once that gets slow.
async function readSavedNotes() {
  if (!bucket) return [];

  const command = new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix });
  const { Contents = [] } = await s3.send(command);

  return Promise.all(Contents.map(({ Key = "" }) => readSavedNote(Key)));
}

// A saved note replaces the one that came with the code
export const readNoteFiles = cache(async () => {
  const originals = await readOriginals();

  const saved = await readSavedNotes().catch((error) => {
    ignoreInDev("The original notes are shown, S3 did not answer:", error);

    return [];
  });

  return new Map(originals.concat(saved));
});

export function writeNote(slug: string, file: NoteFile, etag?: string) {
  return writeJson(`${prefix}${slug}.json`, JSON.stringify(file), etag);
}

// What visitors see, the newest first
export async function readNotes(): Promise<Note[]> {
  const files = await readNoteFiles();
  const notes = Array.from(files, ([slug, { live }]) => live && { ...live, slug });

  return notes
    .filter((note) => note !== undefined)
    .toSorted((first, second) => second.date.localeCompare(first.date));
}
