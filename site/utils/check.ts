import { patterns } from "@/constants/patterns";
import { seasonChoices } from "@/constants/seasons";
import type { Announcement } from "@/types/announcement";
import type { Item } from "@/types/item";
import type { Block, Row } from "@/types/layout";
import type { NoteData } from "@/types/note";
import type { Entry, Project } from "@/types/project";
import type { Page, SavedSite } from "@/types/site";
import { withoutHidden } from "./items";
import { blocksOf } from "./layout";
import { isDay } from "./note";
import { isFixedPage, takenIds } from "./page";

export function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isFilled(value: unknown): value is string {
  return isText(value) && value.trim() !== "";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isItem(value: unknown): value is Record<string, unknown> & { id: string } {
  return isRecord(value) && isText(value.id);
}

function isListOf<Part>(value: unknown, isPart: (part: unknown) => part is Part): value is Part[] {
  return Array.isArray(value) && value.every(isPart);
}

function areDifferent(texts: string[]) {
  return new Set(texts).size === texts.length;
}

function isLabelled(value: unknown): value is Item {
  return isItem(value) && isText(value.label);
}

function areLabelled(value: unknown): value is Item[] {
  return isListOf(value, isLabelled);
}

function isMaster(value: unknown) {
  return (
    isRecord(value) && Object.values(value).every(areLabelled) && areLabelled(value.logo) && value.logo.length === 1
  );
}

function isEntry(value: unknown): value is Entry {
  return isItem(value) && isRecord(value.values);
}

function isBlock(value: unknown): value is Block {
  return isItem(value) && isFilled(value.kind) && isRecord(value.values);
}

function isColumn(value: unknown): value is Block[] {
  return isListOf(value, isBlock);
}

function isRow(value: unknown): value is Row {
  return isItem(value) && isFilled(value.widths) && isListOf(value.columns, isColumn);
}

function hasOnePage(rows: Row[]) {
  const places = blocksOf(rows).filter(({ kind }) => kind === "content");

  return places.length === 1;
}

function isProject(value: unknown): value is Project {
  return (
    isRecord(value) &&
    isFilled(value.name) &&
    Array.isArray(value.stack) &&
    isListOf(value.links, isEntry) &&
    isText(value.body) &&
    isRecord(value.seo)
  );
}

function belongsToLayout({ kind }: Block) {
  return kind === "content" || kind === "contact";
}

function isPage(value: unknown): value is Page {
  return (
    isItem(value) &&
    patterns.projectName.test(value.id) &&
    isText(value.name) &&
    isListOf(value.rows, isRow) &&
    !blocksOf(value.rows).some(belongsToLayout)
  );
}

function arePages(value: unknown) {
  if (!isListOf(value, isPage)) return false;

  const ids = value.map(({ id }) => id);
  // Home and Writing are always there, the other taken ids never are
  const areTakenRight = takenIds.every((id) => ids.includes(id) === isFixedPage(id));

  return areDifferent(ids) && areTakenRight;
}

function areProjects(value: unknown) {
  if (!isListOf(value, isProject)) return false;

  const names = value.map(({ name }) => name);

  return areDifferent(names);
}

// A day that is none would stop the page that shows it
function isAnnouncement(value: unknown): value is Announcement {
  if (!isItem(value)) return false;

  return value.date === undefined || (isText(value.date) && isDay(value.date) && isFilled(value.text));
}

function isSeo(value: unknown) {
  return isRecord(value) && isRecord(value.site) && isRecord(value.pages) && Object.values(value.pages).every(isRecord);
}

// Nothing: saved from before there were any
function isSeasonChoice(value: unknown) {
  return value === undefined || (isText(value) && seasonChoices.includes(value));
}

// Only what would break the public pages. The rest is one person writing about themselves.
export function isSavedSite(value: unknown): value is SavedSite {
  return (
    isRecord(value) &&
    isMaster(value.master) &&
    isListOf(value.rows, isRow) &&
    hasOnePage(value.rows) &&
    arePages(value.pages) &&
    areProjects(value.projects) &&
    isListOf(value.announcements, isAnnouncement) &&
    isRecord(value.writing) &&
    isSeasonChoice(value.season) &&
    isRecord(value.colors) &&
    isSeo(value.seo)
  );
}

// A hidden page or project can be half written
export function hasRequired({ master, pages, projects, seo }: SavedSite) {
  const { site } = seo;
  const logo = master.logo?.[0];
  const shownPages = withoutHidden(pages);
  const shownProjects = withoutHidden(projects);

  const required = [
    [logo?.label, site.name, site.icon, site.image, site.imageAlt, site.person, site.feedTitle],
    shownPages.map(({ name }) => name),
    shownProjects.flatMap(({ headline, summary }) => [headline, summary]),
  ];

  return required.flat().every(isFilled);
}

function isNoteSeo(value: unknown) {
  if (!isRecord(value)) return false;

  return Object.entries(value).every(([key, part]) => (key === "visible" ? typeof part === "boolean" : isText(part)));
}

export function isNoteData(value: unknown): value is NoteData {
  return (
    isRecord(value) &&
    isText(value.title) &&
    isText(value.summary) &&
    isText(value.date) &&
    isText(value.body) &&
    isListOf(value.tags, isText) &&
    isListOf(value.related, isText) &&
    isNoteSeo(value.seo)
  );
}

// A draft only needs a title. Visitors need the rest too.
export function canPublish({ title, summary, date, body, tags }: NoteData) {
  const isWritten = [title, summary, body].every(isFilled);

  return isWritten && isDay(date) && tags.length > 0;
}
