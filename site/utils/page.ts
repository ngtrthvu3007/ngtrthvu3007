import { site } from "@/constants/site";
import type { Block, Row } from "@/types/layout";
import type { Entry } from "@/types/project";
import type { Page } from "@/types/site";
import { visibleBlocks } from "./layout";
import { fillText } from "./text";

export const homeId = "home";
export const writingId = "writing";
const projectsId = "projects";

// Other parts of the site have these addresses, or link to them
export const takenIds = [homeId, writingId, "admin", "api"];

export function isFixedPage(id: string) {
  return id === homeId || id === writingId;
}

export function isHeading({ kind }: Pick<Block, "kind">) {
  return kind === "title" || kind === "intro";
}

function makeRow(name: string, block: Block): Row {
  return {
    id: `${block.id}-row`,
    name,
    widths: "1",
    columns: [[block]],
  };
}

const ownKinds = ["intro", "projects", "announcements", "writing"] as const;

function sectionToRow({ id, hidden, values }: Entry): Row {
  const kind = ownKinds.find((own) => own === id) ?? "section";
  const name = String(values.title || "Introduction");
  const row = makeRow(name, { id, kind, values });

  return { ...row, hidden };
}

// Home was a list of sections before it was a page. Every section becomes a row with one block.
export function makeHomePage(sections: Entry[]): Page {
  return {
    id: homeId,
    name: "Home",
    rows: sections.map(sectionToRow),
  };
}

export function makeWritingPage(name: string, title: string, text: string): Page {
  return {
    id: writingId,
    name,
    rows: [
      makeRow("Title", { id: "title", kind: "title", values: { title, text, feed: true } }),
      makeRow("Notes", { id: "all-notes", kind: "allNotes", values: {} }),
    ],
  };
}

export function makeProjectsPage(name: string, title: string, text: string): Page {
  return {
    id: projectsId,
    name,
    rows: [
      makeRow("Title", { id: "title", kind: "title", values: { title, text } }),
      makeRow("Projects", { id: "all-projects", kind: "projects", values: { title: name, toolsDisplay: "label" } }),
    ],
  };
}

// Hidden, so that publishing something else does not put a half-written page on the site
export function newPage(id: string, name: string): Page {
  return {
    id,
    name,
    hidden: true,
    rows: [
      makeRow("Title", { id: "title", kind: "title", values: { title: name } }),
      makeRow("Text", { id: "article", kind: "article", values: {} }),
    ],
  };
}

// The text under the title, which search engines get when the page has no description of its own
export function pageLead({ rows }: Page, count: number) {
  const title = visibleBlocks(rows).find(({ kind }) => kind === "title");
  const text = String(title?.values.text ?? "");

  return fillText(text, { count });
}

export function pagePath(id: string) {
  return id === homeId ? "/" : `/${id}/`;
}

export function projectPath(name: string) {
  return `/projects/${name}/`;
}

export function notePath(slug: string) {
  return `${site.writing}${slug}.html`;
}
