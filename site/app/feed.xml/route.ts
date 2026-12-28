import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { topicsIn } from "@/utils/note";
import { notePath } from "@/utils/paths";
import { fill } from "@/utils/text";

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
  const [newest] = notes;
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(seo.site.feedTitle)}</title>
    <link>${site.url}${site.writing}</link>
    <description>${escapeXml(fill(writing.lead, { count: notes.length }))}</description>
    <language>${locale.lang}</language>
${newest ? `    <lastBuildDate>${day(newest.date)}</lastBuildDate>\n` : ""}    <atom:link href="${site.url}${site.feed}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(feed, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
