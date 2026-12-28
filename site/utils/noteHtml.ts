import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import type { Drawing } from "@/types/note";

const { copy } = messages.contact;

// Runs in the browser only. The site shows a few parts with a wrapper that the editor does not know.
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

export function toEditor(html: string) {
  const { body } = parse(html);
  body.querySelectorAll("button.code-copy").forEach((button) => button.remove());
  // Tiptap drops a line break that stands alone between two coloured words
  body.querySelectorAll("pre span").forEach((word) => {
    const next = word.nextSibling;
    if (next?.nodeType === Node.TEXT_NODE && !next.textContent?.trim()) word.append(next);
  });
  return body.innerHTML;
}

function wrap(element: Element, className: string) {
  const box = element.ownerDocument.createElement("div");
  box.className = className;
  element.replaceWith(box);
  box.append(element);
  return box;
}

function unwrapSingleParagraphs(body: HTMLElement) {
  body.querySelectorAll("li, td, th, .callout").forEach((element) => {
    const [first, second] = [...element.children].filter(({ localName }) => localName === "p");
    if (first && !second) first.replaceWith(...first.childNodes);
  });
}

function moveHeadingRow(table: HTMLTableElement) {
  const [firstRow] = table.rows;
  if (!firstRow) return;
  const isHeading = [...firstRow.cells].every(({ localName }) => localName === "th");
  if (isHeading) table.createTHead().append(firstRow);
}

function wrapTables(body: HTMLElement) {
  body.querySelectorAll("table").forEach((table) => {
    table.removeAttribute("style");
    table.querySelector("colgroup")?.remove();
    moveHeadingRow(table);
    wrap(table, "table-wrap");
  });
}

function copyButton(page: Document) {
  const button = page.createElement("button");
  button.type = "button";
  button.className = "code-copy";
  button.append(Object.assign(page.createElement("span"), { textContent: copy }));
  return button;
}

function addCopyButtons(body: HTMLElement) {
  body.querySelectorAll("pre").forEach((code) => {
    code.tabIndex = 0;
    wrap(code, "code-block").prepend(copyButton(body.ownerDocument));
  });
}

function markOutsideLinks(body: HTMLElement) {
  body.querySelectorAll("a").forEach((link) => {
    if (patterns.outsideLink.test(link.getAttribute("href") ?? "")) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });
}

function removeEmptyEnds(body: HTMLElement) {
  body.querySelectorAll("figcaption:empty").forEach((caption) => caption.remove());
  const last = body.lastElementChild;
  if (last?.localName === "p" && !last.childNodes.length) last.remove();
}

export function toSite(html: string) {
  const { body } = parse(html);
  unwrapSingleParagraphs(body);
  wrapTables(body);
  addCopyButtons(body);
  markOutsideLinks(body);
  removeEmptyEnds(body);
  return body.innerHTML;
}

const blocks = (
  "li, ol, h2, h3, tr, th, td, figure, figcaption, img, svg, pre, video, " +
  ".columns-box, .callout, .article-lead"
).split(", ");
// Bold around a link can come out in three pieces that look the same, so for these the words count and not the tags
const marks = "a, strong, em, code, pre span".split(", ");

// The words and the parts of a text
const contentOf = (html: string) => {
  const { body } = parse(toEditor(html));
  const textIn = (part: string) => [...body.querySelectorAll(part)].map(({ textContent }) => textContent).join("");
  return JSON.stringify([
    blocks.map((part) => body.querySelectorAll(part).length),
    [...marks.map(textIn), body.textContent].map((words) => words.replace(patterns.whitespace, "")),
    textIn("pre"),
    [...body.querySelectorAll("p, h2, h3, td, th, figcaption")].map(({ textContent }) =>
      textContent.replace(patterns.whitespace, " ").trim(),
    ),
  ]);
};

export const sameContent = (one: string, other: string) => contentOf(one) === contentOf(other);

export function drawingHtml({ code, label, caption }: Drawing) {
  const { body } = parse(code);
  const svg = body.querySelector("svg");
  if (!svg) return "";
  body.querySelectorAll("script").forEach((script) => script.remove());
  svg.setAttribute("class", "diagram light");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  const figure = body.ownerDocument.createElement("figure");
  figure.append(svg);
  if (caption) figure.append(Object.assign(body.ownerDocument.createElement("figcaption"), { textContent: caption }));
  return figure.outerHTML;
}
