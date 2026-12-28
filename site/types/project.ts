import type { Values } from "./item";
import type { SeoValues } from "./seo";

export type OriginalProject = {
  name: string;
  kind: string;
  stage?: string;
  tagline: string;
  headline: string;
  summary: string;
  description: string;
  imageAlt?: string;
  stack: string[];
  links: { label: string; href: string; action?: string }[];
  // HTML, as the editor writes it
  body: string;
};

export type Release = { project: string; version: string; date: string; prerelease: boolean };

// A section of Home or a link of a project
export type Entry = { id: string; hidden?: boolean; values: Values };
// The name is also the address of the page and the repository on GitHub
export type Project = {
  name: string;
  hidden?: boolean;
  icon?: string;
  // Ids in master data
  kind?: string;
  stage?: string;
  headline: string;
  summary: string;
  stack: string[];
  links: Entry[];
  // HTML from the editor
  body: string;
  seo: SeoValues;
};

export type GithubRelease = { tag_name: string; published_at: string | null; prerelease: boolean };
