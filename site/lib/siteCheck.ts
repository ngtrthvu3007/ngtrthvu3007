import type { SavedSite } from "./siteData";

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const areItems = (value: unknown): value is Record<string, unknown>[] =>
  Array.isArray(value) && value.every((item) => isRecord(item) && typeof item.id === "string");
const isFilled = (value: unknown) => typeof value === "string" && value.trim() !== "";

const isRow = ({ widths, columns }: Record<string, unknown>) =>
  isFilled(widths) &&
  Array.isArray(columns) &&
  columns.every((blocks) => areItems(blocks) && blocks.every(({ kind, values }) => isFilled(kind) && isRecord(values)));

// Only what would break the public pages. The rest is one person writing about themselves.
export function isSavedSite(value: unknown): value is SavedSite {
  if (!isRecord(value)) return false;
  const { master, rows, home, writing, colors, seo } = value;
  return (
    isRecord(master) &&
    Object.values(master).every((items) => areItems(items) && items.every(({ label }) => typeof label === "string")) &&
    areItems(master.logo) &&
    master.logo.length === 1 &&
    areItems(rows) &&
    rows.every(isRow) &&
    rows.flatMap(({ columns }) => (columns as { kind: string }[][]).flat()).filter(({ kind }) => kind === "content")
      .length === 1 &&
    areItems(home) &&
    home.every(({ values }) => isRecord(values)) &&
    isRecord(writing) &&
    isRecord(colors) &&
    isRecord(seo) &&
    isRecord(seo.site) &&
    isRecord(seo.pages) &&
    Object.values(seo.pages).every(isRecord)
  );
}

export const hasRequired = ({ master, seo: { site } }: SavedSite) =>
  [master.logo?.[0].label, site.name, site.icon, site.image, site.imageAlt, site.person, site.feedTitle].every(
    isFilled,
  );
