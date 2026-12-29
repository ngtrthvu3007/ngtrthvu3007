import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { Link, Title } from "@/components/antd";
import { JsonLd } from "@/components/JsonLd";
import { NoteItem } from "@/components/NoteItem";
import { ProjectPart } from "@/components/ProjectPart";
import { Prose } from "@/components/Prose";
import { Day } from "@/components/Section";
import { messages } from "@/constants/messages";
import { shareImageSize, site } from "@/constants/site";
import { readNotes } from "@/lib/notes";
import { getSiteData } from "@/lib/siteStore";
import { authorData, breadcrumbData, noteSeo, pageMetadata, shownSeo } from "@/utils/seo";
import { findTopics, toNoteSummary, toPlainNote } from "@/utils/note";
import { notePath } from "@/utils/page";
import { fillText } from "@/utils/text";

type NotePageProps = { params: Promise<{ file: string }> };

const { locale, writing } = messages;

// A note published after the build gets its page on the first visit
export async function generateStaticParams() {
  const notes = await readNotes();

  return notes.map(({ slug }) => ({ file: `${slug}.html` }));
}

async function readNote({ params }: NotePageProps) {
  const { file } = await params;
  const notes = await readNotes();
  const note = notes.find(({ slug }) => `${slug}.html` === file) ?? notFound();

  const notesBySlug = new Map(notes.map((other) => [other.slug, other]));
  const related = note.related.map((slug) => notesBySlug.get(slug)).filter((other) => other !== undefined);

  return { note, related };
}

export async function generateMetadata(props: NotePageProps): Promise<Metadata> {
  const { note } = await readNote(props);
  const { seo, master } = await getSiteData();
  const page = pageMetadata(noteSeo(note), seo);
  const topics = findTopics(master, note.tags);

  return {
    ...page,
    openGraph: {
      ...page.openGraph,
      type: "article",
      publishedTime: note.date,
      modifiedTime: note.updated,
      authors: [`${site.url}/`],
      tags: topics.map(({ key }) => key),
    },
  };
}

export default async function NotePage(props: NotePageProps) {
  const { note, related } = await readNote(props);
  const { slug, title, date, updated, minutes, tags, body } = note;
  const url = site.url + notePath(slug);
  const { seo, master } = await getSiteData();
  const { description, image } = shownSeo(noteSeo(note), seo.site);
  const topics = findTopics(master, tags);

  return (
    <SiteShell>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: title,
              description,
              url,
              mainEntityOfPage: url,
              image: { "@type": "ImageObject", url: site.url + image, ...shareImageSize },
              datePublished: date,
              dateModified: updated,
              author: authorData(seo),
              publisher: { "@id": `${site.url}/#person` },
              isPartOf: { "@type": "Blog", "@id": `${site.url}${site.writing}#blog` },
              keywords: topics.map(({ key }) => key).join(", "),
              inLanguage: locale.lang,
            },
            breadcrumbData(seo, [
              { name: writing.title, path: site.writing },
              { name: title, path: notePath(slug) },
            ]),
          ],
        }}
      />

      <article className="pt-[clamp(1.75rem,4vw,2.75rem)]">
        <Link
          href={site.writing}
          className="inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hover:text-foreground">
          {writing.back}
        </Link>
        <Title className="mt-5 text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em] text-balance">
          {title}
        </Title>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-tiny/[1.4] text-muted-foreground">
          <Day date={date} />
          <span>{fillText(writing.minutes, { minutes })}</span>
          <ul className="flex flex-wrap gap-x-5">
            {topics.map(({ key, label }) => (
              <li key={key}>
                <Link
                  href={`${site.writing}?tag=${key}`}
                  className="inline-block py-1.5 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Prose html={body} />

        {related.length > 0 && (
          <ProjectPart title={writing.related}>
            <ul className="border-t border-border">
              {related.map((other) => (
                <NoteItem key={other.slug} note={toNoteSummary(toPlainNote(other), master)} />
              ))}
            </ul>
          </ProjectPart>
        )}
      </article>
    </SiteShell>
  );
}
