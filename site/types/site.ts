import type { Palette, PaletteChanges } from "./colors";
import type { Item } from "./item";
import type { Row } from "./layout";
import type { MasterData, MasterKey } from "./masterData";
import type { Entry, Project } from "./project";
import type { SeoData } from "./seo";

export type SaveResult = { etag?: string; problem?: string };

export type NoteSort = "newest" | "oldest";
// The list on the Writing page
export type WritingSettings = { search: boolean; filter: boolean; sorter: boolean; sort: NoteSort; pageSize: string };
type PaletteKey = "draft" | "public" | "admin";
type Pages = { rows: Row[]; home: Entry[]; projects: Project[]; writing: WritingSettings; seo: SeoData };
export type SiteData = Pages & { master: MasterData; colors: Record<PaletteKey, Palette> };
// What goes to S3: the items without the settings of their lists, and only the changed colours
export type SavedSite = Pages & {
  master: Partial<Record<MasterKey, Item[]>>;
  colors: Partial<Record<PaletteKey, PaletteChanges>>;
};

export type DraftState = { data: SiteData; etag?: string; published: boolean; problem?: string };
