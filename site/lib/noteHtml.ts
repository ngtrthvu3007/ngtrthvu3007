import { patterns } from "@/constants/patterns";
import { messages } from "./messages";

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

export function toSite(html: string) {
  const page = parse(html);
  const { body } = page;
  const wrap = (element: Element, className: string) => {
    const box = page.createElement("div");
    box.className = className;
    element.replaceWith(box);
    box.append(element);
    return box;
  };

  body.querySelectorAll("li, td, th, .callout").forEach((element) => {
    const texts = [...element.children].filter(({ localName }) => localName === "p");
    if (texts.length === 1) texts[0].replaceWith(...texts[0].childNodes);
  });
  body.querySelectorAll("table").forEach((table) => {
    table.removeAttribute("style");
    table.querySelector("colgroup")?.remove();
    const [first] = table.rows;
    if (first && [...first.cells].every(({ localName }) => localName === "th")) table.createTHead().append(first);
    wrap(table, "table-wrap");
  });
  body.querySelectorAll("pre").forEach((code) => {
    code.tabIndex = 0;
    const button = page.createElement("button");
    button.type = "button";
    button.className = "code-copy";
    button.append(Object.assign(page.createElement("span"), { textContent: copy }));
    wrap(code, "code-block").prepend(button);
  });
  body.querySelectorAll("a").forEach((link) => {
    const outside = patterns.outsideLink.test(link.getAttribute("href") ?? "");
    for (const [name, value] of [["target", "_blank"], ["rel", "noopener"]])
      if (outside) link.setAttribute(name, value);
      else link.removeAttribute(name);
  });
  body.querySelectorAll("figcaption:empty").forEach((caption) => caption.remove());
  const last = body.lastElementChild;
  if (last?.localName === "p" && !last.childNodes.length) last.remove();
  return body.innerHTML;
}

const blocks = "li, ol, h2, h3, tr, th, td, figure, figcaption, img, svg, pre, .callout, .article-lead".split(", ");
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

type Drawing = { code: string; label: string; caption: string };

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

export async function pictureSize(src: string) {
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  return { width: picture.naturalWidth, height: picture.naturalHeight };
}
