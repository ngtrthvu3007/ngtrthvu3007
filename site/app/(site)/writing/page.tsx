import type { Metadata } from "next";
import { Link, Paragraph, Title } from "@/components/antd";
import { JsonLd } from "@/components/JsonLd";
import { NoteList } from "@/components/NoteList";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { author, breadcrumb } from "@/utils/jsonLd";
import { pageMetadata } from "@/utils/metadata";
import { plainNote, summaryOf, topicsIn } from "@/utils/note";
import { notePath } from "@/utils/paths";
import { writingSeo } from "@/utils/seo";
import { fill } from "@/utils/text";

const { nav, writing } = messages;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteData();
  return pageMetadata(writingSeo(await readNotes()), seo);
}

export default async function WritingPage() {
  const notes = await readNotes();
  const { seo, master, writing: settings } = await getSiteData();
  const lead = fill(writing.lead, { count: notes.length });

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Blog",
              "@id": `${site.url}${site.writing}#blog`,
              name: `${writing.title} · ${seo.site.name}`,
              description: lead,
              url: site.url + site.writing,
              author: author(seo),
              blogPost: notes.map(({ slug, title, date }) => ({
                "@type": "BlogPosting",
                headline: title,
                url: site.url + notePath(slug),
                datePublished: date,
              })),
            },
            breadcrumb(seo, [{ name: writing.title, path: site.writing }]),
          ],
        }}
      />

      <section className="pt-[clamp(2.5rem,7vw,4rem)]">
        <Title className="text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em] text-balance">
          {writing.headline}
        </Title>
        <Paragraph type="secondary" className="mt-4 mb-0 text-pretty">
          {lead}{" "}
          <Link href={site.feed} className="hairline">
            {nav.rss}
          </Link>
        </Paragraph>
        <NoteList
          notes={notes.map((note) => summaryOf(plainNote(note), master))}
          topics={topicsIn(
            master,
            master.topics.items.map(({ id }) => id),
          )}
          catalogs={master.catalogs.items.map(({ id, label }) => ({ value: id, label }))}
          settings={settings}
        />
      </section>
    </>
  );
}
