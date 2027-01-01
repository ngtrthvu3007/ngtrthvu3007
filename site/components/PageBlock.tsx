import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import type { Item, Value, Values } from "@/types/item";
import type { Block } from "@/types/layout";
import type { MasterData } from "@/types/masterData";
import type { PlainNote } from "@/types/note";
import type { Release } from "@/types/project";
import type { SiteData } from "@/types/site";
import type { ToolsDisplay } from "@/types/tools";
import { listAnnouncements } from "@/utils/announcements";
import { findByIds, withoutHidden } from "@/utils/items";
import { findImageFile, listTools } from "@/utils/masterData";
import { findTopics, toNoteSummary } from "@/utils/note";
import { fillText } from "@/utils/text";
import { AnnouncementItems } from "./AnnouncementItems";
import { AvatarCard } from "./AvatarCard";
import { Link, Paragraph, Title } from "./antd";
import { NoteItem } from "./NoteItem";
import { NoteList } from "./NoteList";
import { ProjectItem } from "./ProjectItem";
import { Prose } from "./Prose";
import { Section } from "./Section";
import { SiteBlock } from "./SiteBlock";
import { StackList } from "./StackList";
import { TypedText } from "./TypedText";

const { intro, nav, writing } = messages;

export type PageContent = Pick<SiteData, "master" | "projects" | "announcements" | "writing"> & {
  releases: Release[];
  notes: PlainNote[];
};

function findChosen(items: Item[], ids?: Value) {
  return Array.isArray(ids) ? findByIds(items, ids) : [];
}

function Certificate({ certificate, master }: { certificate: Item; master: MasterData }) {
  const { label, short, detail } = certificate;

  return (
    <p className="flex items-center gap-1.5">
      <img
        src={findImageFile(master, certificate)}
        width="28"
        height="28"
        alt=""
        className="-my-1.75 size-7 flex-none"
      />
      <Link
        href={detail}
        title={label}
        aria-label={label}
        className="font-mono text-tiny/none text-muted-foreground hairline">
        {short}
      </Link>
    </p>
  );
}

type IntroProps = { values: Values; master: MasterData; stack: ReactNode };

function Intro({ values, master, stack }: IntroProps) {
  const certificates = findChosen(master.certificates.items, values.certificates);

  return (
    <section aria-labelledby="intro-h" className="pt-[clamp(4rem,12vw,7rem)]">
      <p data-prompt className="font-mono text-sm/[1.4] text-muted-foreground motion-safe:animate-rise">
        <span className="text-primary">ngtrthvu</span> ~ % whoami
      </p>
      <div className="mt-5 flex items-center gap-10">
        <AvatarCard />
        <div>
          <Title id="intro-h" className="text-name/[1.05] font-medium tracking-[-0.04em]">
            <TypedText text={String(values.greeting)} />
          </Title>
          <p className="mt-1.5 font-mono text-tiny/[1.4] text-muted-foreground motion-safe:animate-rise [animation-delay:0.5s]">
            {values.say}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono text-tiny/none text-muted-foreground motion-safe:animate-rise [animation-delay:0.6s]">
            <p className="flex items-center gap-2.5">
              <svg className="rounded-xs" viewBox="0 0 30 20" width="21" height="14" aria-hidden="true">
                <rect className="fill-flag-red" width="30" height="20" />
                <polygon
                  className="fill-flag-yellow"
                  points="15,4 16.35,8.15 20.71,8.15 17.18,10.71 18.53,14.85 15,12.29 11.47,14.85 12.82,10.71 9.29,8.15 13.65,8.15"
                />
              </svg>
              {intro.madeIn}
            </p>
            {certificates.map((certificate) => (
              <Certificate key={certificate.id} certificate={certificate} master={master} />
            ))}
          </div>
        </div>
      </div>
      <Paragraph type="secondary" className="mt-6 mb-0 motion-safe:animate-rise [animation-delay:0.65s]">
        {values.who}
      </Paragraph>
      <Paragraph type="secondary" className="mt-4 mb-0 motion-safe:animate-rise [animation-delay:0.8s]">
        {values.work} {intro.cvBefore}{" "}
        <Link href={site.cv} className="hairline">
          {intro.cvLink}
        </Link>
        .
      </Paragraph>
      {stack}
    </section>
  );
}

function PageTitle({ values, noteCount }: { values: Values; noteCount: number }) {
  const lead = fillText(String(values.text ?? ""), { count: noteCount });

  return (
    <section className="pt-[clamp(2.5rem,7vw,4rem)]">
      <Title className="text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em] text-balance">
        {String(values.title ?? "")}
      </Title>
      {(lead || values.feed) && (
        <Paragraph type="secondary" className="mt-4 mb-0 whitespace-pre-line text-pretty">
          {lead}{" "}
          {values.feed && (
            <Link href={site.feed} className="hairline">
              {nav.rss}
            </Link>
          )}
        </Paragraph>
      )}
    </section>
  );
}

function AllNotes({ content }: { content: PageContent }) {
  const { master, notes, writing: settings } = content;
  const topicIds = master.topics.items.map(({ id }) => id);

  return (
    <NoteList
      notes={notes.map((note) => toNoteSummary(note, master))}
      topics={findTopics(master, topicIds)}
      catalogs={master.catalogs.items.map(({ id, label }) => ({ value: id, label }))}
      settings={settings}
    />
  );
}

type PageBlockProps = { block: Block; content: PageContent };

// A block of a page. The kinds that Layout has too are drawn the same way here.
export function PageBlock({ block, content }: PageBlockProps) {
  const { id, kind, values } = block;
  const { master, notes, releases } = content;

  const projects = withoutHidden(content.projects);
  const title = String(values.title ?? "");
  const count = Number(values.count) || 0;

  const display: ToolsDisplay = values.toolsDisplay === "label" ? "label" : "icon-label";
  const toolIds = findChosen(master.tools.items, values.tools).map((tool) => tool.id);

  const showTools = (className: string) =>
    toolIds.length > 0 && (
      <StackList
        ids={toolIds}
        tools={listTools(master)}
        display={display}
        label={intro.stackLabel}
        className={className}
      />
    );
  const toolsBelow = showTools("mt-4");

  switch (kind) {
    case "title":
      return <PageTitle values={values} noteCount={notes.length} />;
    case "article":
      return <Prose html={String(values.body ?? "")} />;
    case "intro": {
      const introTools = showTools("mt-6 motion-safe:animate-rise [animation-delay:0.9s]");

      return <Intro values={values} master={master} stack={introTools} />;
    }
    case "projects":
      return (
        <Section id={kind} title={title} count={projects.length} after={toolsBelow}>
          {projects.map((project) => (
            <ProjectItem
              key={project.name}
              project={project}
              master={master}
              display={display}
              release={releases.find((release) => release.project === project.name)}
            />
          ))}
        </Section>
      );
    case "announcements": {
      const announcements = withoutHidden(listAnnouncements(releases, content.announcements)).slice(0, count);

      return (
        announcements.length > 0 && <AnnouncementItems title={title} announcements={announcements} after={toolsBelow} />
      );
    }
    case "writing": {
      const after = (
        <>
          <Link
            href={site.writing}
            className="mt-4 inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
            {fillText(writing.all, { count: notes.length })}
          </Link>
          {toolsBelow}
        </>
      );

      return (
        <Section id={kind} title={title} count={notes.length} after={after}>
          {notes.slice(0, count).map((note) => (
            <NoteItem key={note.slug} note={toNoteSummary(note, master)} />
          ))}
        </Section>
      );
    }
    case "allNotes":
      return <AllNotes content={content} />;
    case "section": {
      const after = (
        <>
          {values.text && (
            <Paragraph type="secondary" className="mt-4 mb-0 whitespace-pre-line">
              {values.text}
            </Paragraph>
          )}
          {toolsBelow}
        </>
      );

      return <Section id={id} title={title} after={after} />;
    }
    default:
      return <SiteBlock block={block} master={master} notes={notes} />;
  }
}
