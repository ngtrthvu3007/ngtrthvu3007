import type { Row } from "@/types/layout";
import type { SavedSite } from "@/types/site";
import { areItems, isFilled, isRecord, isText } from "./check";
import { blocksOf } from "./layout";

const isMaster = (value: unknown) =>
  isRecord(value) &&
  Object.values(value).every((items) => areItems(items) && items.every(({ label }) => isText(label))) &&
  areItems(value.logo) &&
  value.logo.length === 1;

const areEntries = (value: unknown) => areItems(value) && value.every(({ values }) => isRecord(values));

const areBlocks = (value: unknown) =>
  areItems(value) && value.every(({ kind, values }) => isFilled(kind) && isRecord(values));

const isRow = ({ widths, columns }: Record<string, unknown>) =>
  isFilled(widths) && Array.isArray(columns) && columns.every(areBlocks);

const areRows = (value: unknown): value is Row[] => areItems(value) && value.every(isRow);

const hasOnePage = (rows: Row[]) => blocksOf(rows).filter(({ kind }) => kind === "content").length === 1;

const isProject = (value: unknown) =>
  isRecord(value) &&
  isFilled(value.name) &&
  Array.isArray(value.stack) &&
  areEntries(value.links) &&
  isText(value.body) &&
  isRecord(value.seo);

const areProjects = (value: unknown) =>
  Array.isArray(value) && value.every(isProject) && new Set(value.map(({ name }) => name)).size === value.length;

const isSeo = (value: unknown) =>
  isRecord(value) && isRecord(value.site) && isRecord(value.pages) && Object.values(value.pages).every(isRecord);

// Only what would break the public pages. The rest is one person writing about themselves.
export const isSavedSite = (value: unknown): value is SavedSite =>
  isRecord(value) &&
  isMaster(value.master) &&
  areRows(value.rows) &&
  hasOnePage(value.rows) &&
  areEntries(value.home) &&
  areProjects(value.projects) &&
  isRecord(value.writing) &&
  isRecord(value.colors) &&
  isSeo(value.seo);

// A hidden project can be half written
export const hasRequired = ({ master, projects, seo: { site } }: SavedSite) =>
  [
    master.logo?.[0]?.label,
    ...[site.name, site.icon, site.image, site.imageAlt, site.person, site.feedTitle],
    ...projects.flatMap(({ hidden, headline, summary }) => (hidden ? [] : [headline, summary])),
  ].every(isFilled);
