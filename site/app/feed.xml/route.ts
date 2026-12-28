import { site } from "@/constants/site";
import { fill, messages } from "@/lib/messages";
import { topicsIn } from "@/lib/noteData";
import { readNotes } from "@/lib/notes";
import { notePath } from "@/lib/site";
import { getSiteData } from "@/lib/siteStore";

const { locale, writing } = messages;

export const dynamic = "force-static";

const escapeXml = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const day = (date: string) => new Date(date).toUTCString();

export async function GET() {
  const notes = await readNotes();
  const { seo, master } = await getSiteData();
  const items = notes.map(({ slug, title, summary, date, tags }) => {
    const url = site.url + notePath(slug);
    return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${day(date)}</pubDate>
      <description>${escapeXml(summary)}</description>
${topicsIn(master, tags)
  .map(({ label }) => `      <category>${escapeXml(label)}</category>`)
  .join("\n")}
    </item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(seo.site.feedTitle)}</title>
    <link>${site.url}${site.writing}</link>
    <description>${escapeXml(fill(writing.lead, { count: notes.length }))}</description>
    <language>${locale.lang}</language>
${notes.length ? `    <lastBuildDate>${day(notes[0].date)}</lastBuildDate>\n` : ""}    <atom:link href="${site.url}${site.feed}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
