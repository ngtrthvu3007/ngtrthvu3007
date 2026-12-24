import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link, Title } from "@/components/antd";
import { CopyCode } from "@/components/CopyCode";
import { JsonLd } from "@/components/JsonLd";
import { NoteItem } from "@/components/NoteItem";
import { ProjectPart } from "@/components/ProjectPart";
import { Day } from "@/components/Section";
import { noteTags } from "@/constants/noteTags";
import { shareImageSize, site } from "@/constants/site";
import { renderBody } from "@/lib/markdown";
import { fill, messages } from "@/lib/messages";
import { pageMetadata } from "@/lib/metadata";
import { readNotes } from "@/lib/notes";
import { breadcrumb, notePath } from "@/lib/site";
import "../prose.css";

type NotePageProps = { params: Promise<{ file: string }> };

const { locale, writing } = messages;

export const generateStaticParams = async () => (await readNotes()).map(({ slug }) => ({ file: `${slug}.html` }));

async function readNote({ params }: NotePageProps) {
  const { file } = await params;
  const notes = await readNotes();
  const note = notes.find(({ slug }) => `${slug}.html` === file) ?? notFound();
  return { note, related: note.related.flatMap((name) => notes.filter(({ slug }) => slug === name)) };
}

export async function generateMetadata(props: NotePageProps): Promise<Metadata> {
  const { note } = await readNote(props);
  const page = pageMetadata(`${note.title} · ${site.name}`, note.description, notePath(note.slug), {
    url: note.image,
    alt: note.title,
  });
  return {
    ...page,
    openGraph: {
      ...page.openGraph,
      type: "article",
      title: note.title,
      description: note.shareText,
      publishedTime: note.date,
      modifiedTime: note.updated,
      authors: [`${site.url}/`],
      tags: note.tags,
    },
  };
}

export default async function NotePage(props: NotePageProps) {
  const { note, related } = await readNote(props);
  const { slug, title, description, image, date, updated, minutes, tags, body, format } = note;
  const url = site.url + notePath(slug);

  return (
    <>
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
              author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.author, url: `${site.url}/` },
              publisher: { "@id": `${site.url}/#person` },
              isPartOf: { "@type": "Blog", "@id": `${site.url}${site.writing}#blog` },
              keywords: tags.join(", "),
              inLanguage: locale.lang,
            },
            breadcrumb([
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
          <span>{fill(writing.minutes, { minutes })}</span>
          <ul className="flex flex-wrap gap-x-5">
            {tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`${site.writing}?tag=${tag}`}
                  className="inline-block py-1.5 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
                  {noteTags[tag]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <CopyCode>
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderBody(body, format) }} />
        </CopyCode>

        {related.length > 0 && (
          <ProjectPart title={writing.related}>
            <ul className="border-t border-border">
              {related.map((other) => (
                <NoteItem key={other.slug} note={other} />
              ))}
            </ul>
          </ProjectPart>
        )}
      </article>
    </>
  );
}
