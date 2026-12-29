import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import type { MasterData } from "@/types/masterData";
import type { Note } from "@/types/note";
import { findTopics } from "@/utils/note";
import { notePath, pageLead, writingId } from "@/utils/page";

const { locale } = messages;

export const dynamic = "force-static";
// Without it Amplify sends /feed.xml round in circles
export const revalidate = 3600;

function escapeXml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function formatDay(date: string) {
  return new Date(date).toUTCString();
}

function makeItem({ slug, title, summary, date, tags }: Note, master: MasterData) {
  const url = site.url + notePath(slug);
  const topics = findTopics(master, tags);
  const categories = topics.map(({ label }) => `      <category>${escapeXml(label)}</category>`);

  return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${formatDay(date)}</pubDate>
      <description>${escapeXml(summary)}</description>
${categories.join("\n")}
    </item>`;
}

export async function GET() {
  const notes = await readNotes();
  const { seo, master, pages } = await getSiteData();

  const writing = pages.find(({ id }) => id === writingId);
  const description = writing ? pageLead(writing, notes.length) : "";
  const items = notes.map((note) => makeItem(note, master));

  const [newest] = notes;
  const lastBuild = newest ? `    <lastBuildDate>${formatDay(newest.date)}</lastBuildDate>\n` : "";

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(seo.site.feedTitle)}</title>
    <link>${site.url}${site.writing}</link>
    <description>${escapeXml(description)}</description>
    <language>${locale.lang}</language>
${lastBuild}    <atom:link href="${site.url}${site.feed}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(feed, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
