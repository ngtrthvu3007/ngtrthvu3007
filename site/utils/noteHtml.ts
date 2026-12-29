import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import type { Drawing } from "@/types/note";

const { copy } = messages.contact;

// Runs in the browser only. The site shows a few parts with a wrapper that the editor does not know.

function parseHtml(html: string) {
  return new DOMParser().parseFromString(html, "text/html");
}

function removeAll(body: HTMLElement, selector: string) {
  body.querySelectorAll(selector).forEach((element) => element.remove());
}

// Tiptap drops a line break that stands alone between two coloured words
function keepSpaceAfter(word: Element) {
  const next = word.nextSibling;
  const isSpace = next?.nodeType === Node.TEXT_NODE && !next.textContent?.trim();

  if (isSpace) word.append(next);
}

export function toEditorHtml(html: string) {
  const { body } = parseHtml(html);

  removeAll(body, "button.code-copy");
  body.querySelectorAll("pre span").forEach(keepSpaceAfter);

  return body.innerHTML;
}

function wrap(element: Element, className: string) {
  const box = element.ownerDocument.createElement("div");
  box.className = className;

  element.replaceWith(box);
  box.append(element);

  return box;
}

function unwrapSingleParagraph(element: Element) {
  const paragraphs = Array.from(element.children).filter(({ localName }) => localName === "p");
  const [paragraph] = paragraphs;

  if (paragraph && paragraphs.length === 1) {
    paragraph.replaceWith(...paragraph.childNodes);
  }
}

function moveHeadingRow(table: HTMLTableElement) {
  const [firstRow] = table.rows;

  if (!firstRow) return;

  const isHeading = Array.from(firstRow.cells).every(({ localName }) => localName === "th");

  if (isHeading) table.createTHead().append(firstRow);
}

function prepareTable(table: HTMLTableElement) {
  table.removeAttribute("style");
  table.querySelector("colgroup")?.remove();

  moveHeadingRow(table);
  wrap(table, "table-wrap");
}

function makeCopyButton(page: Document) {
  const label = page.createElement("span");
  label.textContent = copy;

  const button = page.createElement("button");
  button.type = "button";
  button.className = "code-copy";
  button.append(label);

  return button;
}

function addCopyButton(code: HTMLPreElement) {
  const button = makeCopyButton(code.ownerDocument);
  const box = wrap(code, "code-block");

  code.tabIndex = 0;
  box.prepend(button);
}

function markOutsideLink(link: HTMLAnchorElement) {
  const isOutside = patterns.outsideLink.test(link.getAttribute("href") ?? "");

  if (isOutside) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener");
  } else {
    link.removeAttribute("target");
    link.removeAttribute("rel");
  }
}

function removeEmptyEnd(body: HTMLElement) {
  const last = body.lastElementChild;
  const isEmptyParagraph = last?.localName === "p" && !last.childNodes.length;

  if (isEmptyParagraph) last.remove();
}

export function toSiteHtml(html: string) {
  const { body } = parseHtml(html);

  body.querySelectorAll("li, td, th, .callout").forEach(unwrapSingleParagraph);
  body.querySelectorAll("table").forEach(prepareTable);
  body.querySelectorAll("pre").forEach(addCopyButton);
  body.querySelectorAll("a").forEach(markOutsideLink);

  removeAll(body, "figcaption:empty");
  removeEmptyEnd(body);

  return body.innerHTML;
}

const countedParts = [
  "li",
  "ol",
  "h2",
  "h3",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
  "img",
  "svg",
  "pre",
  "video",
  ".columns-box",
  ".callout",
  ".article-lead",
];

// Bold around a link can come out in three pieces that look the same, so for these the words count and not the tags
const comparedMarks = ["a", "strong", "em", "code", "pre span"];

const textBlocks = "p, h2, h3, td, th, figcaption";

function readTexts(body: HTMLElement, selector: string) {
  return Array.from(body.querySelectorAll(selector), ({ textContent }) => textContent);
}

function withoutSpaces(text: string) {
  return text.replace(patterns.whitespace, "");
}

function withSingleSpaces(text: string) {
  return text.replace(patterns.whitespace, " ").trim();
}

// The words and the parts of a text, to see whether the editor lost something
function describeContent(html: string) {
  const { body } = parseHtml(toEditorHtml(html));

  const content = {
    parts: countedParts.map((part) => body.querySelectorAll(part).length),
    marks: comparedMarks.map((mark) => withoutSpaces(readTexts(body, mark).join(""))),
    words: withoutSpaces(body.textContent),
    code: readTexts(body, "pre").join(""),
    blocks: readTexts(body, textBlocks).map(withSingleSpaces),
  };

  return JSON.stringify(content);
}

export function hasSameContent(one: string, other: string) {
  return describeContent(one) === describeContent(other);
}

function makeCaption(page: Document, text: string) {
  const caption = page.createElement("figcaption");
  caption.textContent = text;

  return caption;
}

export function drawingHtml({ code, label, caption }: Drawing) {
  const { body } = parseHtml(code);
  const svg = body.querySelector("svg");

  if (!svg) return "";

  removeAll(body, "script");
  svg.setAttribute("class", "diagram light");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);

  const page = body.ownerDocument;
  const figure = page.createElement("figure");
  figure.append(svg);

  if (caption) figure.append(makeCaption(page, caption));

  return figure.outerHTML;
}
