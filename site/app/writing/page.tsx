import type { Metadata } from "next";
import { Link, Paragraph, Title } from "@/components/antd";
import { JsonLd } from "@/components/JsonLd";
import { NoteList } from "@/components/NoteList";
import { site } from "@/constants/site";
import { fill, messages } from "@/lib/messages";
import { pageMetadata } from "@/lib/metadata";
import { type Note, readNotes } from "@/lib/notes";
import { getSettings } from "@/lib/settings";
import { breadcrumb, notePath } from "@/lib/site";

const { nav, writing } = messages;

const leadFor = (notes: Note[]) => fill(writing.lead, { count: notes.length });

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(`${writing.title} · ${site.name}`, leadFor(await readNotes()), site.writing);
}

export default async function WritingPage() {
  const notes = await readNotes();
  const { notesPerPage } = await getSettings();
  const lead = leadFor(notes);

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Blog",
              "@id": `${site.url}${site.writing}#blog`,
              name: `${writing.title} · ${site.name}`,
              description: lead,
              url: site.url + site.writing,
              author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.author, url: `${site.url}/` },
              blogPost: notes.map(({ slug, title, date }) => ({
                "@type": "BlogPosting",
                headline: title,
                url: site.url + notePath(slug),
                datePublished: date,
              })),
            },
            breadcrumb([{ name: writing.title, path: site.writing }]),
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
          pageSize={notesPerPage}
          notes={notes.map(({ slug, title, date, summary, tags, minutes }) => ({
            slug,
            title,
            date,
            summary,
            tags,
            minutes,
          }))}
        />
      </section>
    </>
  );
}
