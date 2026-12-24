import { Marked } from "marked";
import { messages } from "./messages";

export type NoteFormat = "html" | "md";

const escapeHtml = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const markdown = new Marked({
  renderer: {
    code: ({ text }) =>
      `<div class="code-block"><button type="button" class="code-copy" aria-label="${messages.writing.copyCode}"><span>${messages.contact.copy}</span></button><pre tabindex="0"><code>${escapeHtml(text)}</code></pre></div>\n`,
    heading({ tokens, depth }) {
      const level = Math.max(2, depth);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
  },
});

export const renderBody = (body: string, format: NoteFormat) =>
  format === "html"
    ? body
    : markdown
        .parse(body, { async: false })
        .replaceAll("<table>", '<div class="table-wrap"><table>')
        .replaceAll("</table>", "</table></div>");
