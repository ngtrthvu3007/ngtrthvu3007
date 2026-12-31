import type { Announcement } from "./announcement";
import type { Palette, PaletteChanges } from "./colors";
import type { Item } from "./item";
import type { Row } from "./layout";
import type { MasterData, MasterKey } from "./masterData";
import type { Project } from "./project";
import type { SeasonChoice } from "./season";
import type { SeoData } from "./seo";

export type SaveResult = { etag?: string; problem?: string };

export type NoteSort = "newest" | "oldest";
// The list on the Writing page
export type WritingSettings = { search: boolean; filter: boolean; sorter: boolean; sort: NoteSort; pageSize: string };
type PaletteKey = "draft" | "public" | "admin";
// The id is also the address: /about/ for "about". Only Home has another one, "/".
export type Page = { id: string; name: string; hidden?: boolean; rows: Row[] };
// The rows here are the ones of Layout, around every page
type Parts = {
  rows: Row[];
  pages: Page[];
  projects: Project[];
  announcements: Announcement[];
  writing: WritingSettings;
  season: SeasonChoice;
  // Whether visitors see when the owner was last on GitHub
  presence: boolean;
  seo: SeoData;
};
export type SiteData = Parts & { master: MasterData; colors: Record<PaletteKey, Palette> };
// What goes to S3: the items without the settings of their lists, and only the changed colours
export type SavedSite = Parts & {
  master: Partial<Record<MasterKey, Item[]>>;
  colors: Partial<Record<PaletteKey, PaletteChanges>>;
};

export type DraftState = { data: SiteData; etag?: string; published: boolean; problem?: string };
