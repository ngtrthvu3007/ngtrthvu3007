import { Code } from "@tiptap/extension-code";
import { CodeBlock } from "@tiptap/extension-code-block";
import { TableKit } from "@tiptap/extension-table";
import { Extension, Mark, mergeAttributes, Node } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import DOMPurify from "dompurify";

const Lead = Extension.create({
  name: "lead",
  addGlobalAttributes: () => [
    {
      types: ["paragraph"],
      attributes: {
        lead: {
          default: false,
          keepOnSplit: false,
          parseHTML: (element) => element.classList.contains("article-lead"),
          renderHTML: ({ lead }) => (lead ? { class: "article-lead" } : {}),
        },
      },
    },
  ],
});

// The colours in the code of the first notes, set by hand
const Tone = Mark.create({
  name: "tone",
  addAttributes: () => ({
    kind: {
      default: "k",
      parseHTML: (element) => element.className,
      renderHTML: ({ kind }) => ({ class: kind }),
    },
  }),
  parseHTML: () => [{ tag: "pre span.k" }, { tag: "pre span.s" }, { tag: "pre span.c" }],
  renderHTML: ({ HTMLAttributes }) => ["span", HTMLAttributes, 0],
});

const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "calloutTitle paragraph+",
  defining: true,
  parseHTML: () => [{ tag: "div.callout" }],
  renderHTML: () => ["div", { class: "callout" }, 0],
});
const CalloutTitle = Node.create({
  name: "calloutTitle",
  content: "text*",
  marks: "",
  defining: true,
  parseHTML: () => [{ tag: "b", context: "callout/", priority: 100 }],
  renderHTML: () => ["b", 0],
});

const pictureIn = (element: HTMLElement) => element.querySelector(":scope > img");
const fromPicture = (name: string) => ({
  default: null,
  parseHTML: (element: HTMLElement) => pictureIn(element)?.getAttribute(name),
});

// A picture with its caption, which is typed right under it
const Picture = Node.create({
  name: "picture",
  group: "block",
  content: "inline*",
  draggable: true,
  isolating: true,
  addAttributes: () => ({
    src: fromPicture("src"),
    alt: fromPicture("alt"),
    width: fromPicture("width"),
    height: fromPicture("height"),
  }),
  parseHTML: () => [
    {
      tag: "figure:not([class])",
      priority: 200,
      getAttrs: (element) => (pictureIn(element) ? null : false),
      contentElement: (element) =>
        (element as HTMLElement).querySelector<HTMLElement>("figcaption") ?? document.createElement("figcaption"),
    },
  ],
  renderHTML: ({ HTMLAttributes }) => [
    "figure",
    ["img", mergeAttributes(HTMLAttributes, { loading: "lazy" })],
    ["figcaption", 0],
  ],
});

const Video = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    src: { default: null },
    poster: { default: null },
    width: { default: null },
    height: { default: null },
    "aria-label": { default: null },
  }),
  parseHTML: () => [{ tag: "video[src]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "video",
    mergeAttributes(HTMLAttributes, { controls: "", muted: "", loop: "", playsinline: "", preload: "none" }),
  ],
});

// Boxes beside each other, two in a row. On a phone they stand below each other.
const Columns = Node.create({
  name: "columns",
  group: "block",
  content: "column+",
  isolating: true,
  parseHTML: () => [{ tag: "div.columns" }],
  renderHTML: () => ["div", { class: "columns" }, 0],
});
const Column = Node.create({
  name: "column",
  content: "block+",
  isolating: true,
  parseHTML: () => [{ tag: "div.columns-box" }],
  renderHTML: () => ["div", { class: "columns-box" }, 0],
});

// Drawings, and the few parts made by hand for one note: kept as they are, to move or to delete.
// Pasted text can hold them too, so what could run a script is taken out.
const Locked = Node.create({
  name: "locked",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    html: { default: "", rendered: false, parseHTML: (element) => DOMPurify.sanitize(element.outerHTML) },
  }),
  parseHTML: () => [{ tag: "figure, ul.state-grid, ul.state-homes", priority: 150 }],
  renderHTML: ({ node }) => {
    const box = document.createElement("template");
    box.innerHTML = node.attrs.html;
    return box.content.firstElementChild ?? ["div"];
  },
});

export const noteExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    link: { openOnClick: false, HTMLAttributes: { target: null, rel: null } },
  }),
  // The site has code in bold and in links
  Code.extend({ excludes: "" }),
  CodeBlock.extend({ marks: "tone" }),
  TableKit.configure({ table: { resizable: false } }),
  Lead,
  Tone,
  Callout,
  CalloutTitle,
  Picture,
  Video,
  Columns,
  Column,
  Locked,
];
