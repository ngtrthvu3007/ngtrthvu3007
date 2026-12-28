import type { ReactNode } from "react";
import { site } from "@/constants/site";
import type { ToolsDisplay } from "@/constants/tools";
import type { Item, Value } from "@/hooks/useItemList";
import type { Project, Release } from "@/lib/content";
import { fileIn, type MasterData, toolsOf } from "@/lib/masterData";
import { fill, messages } from "@/lib/messages";
import { type PlainNote, summaryOf } from "@/lib/noteData";
import type { SiteData } from "@/lib/siteData";
import { Link, Paragraph, Title } from "./antd";
import { AvatarCard } from "./AvatarCard";
import { NoteItem } from "./NoteItem";
import { ProjectItem } from "./ProjectItem";
import { ReleaseList } from "./ReleaseList";
import { Section } from "./Section";
import { StackList } from "./StackList";
import { TypedText } from "./TypedText";

const { intro, writing } = messages;

type HomeSectionsProps = Pick<SiteData, "home" | "master"> & {
  projects: Project[];
  releases: Release[];
  notes: PlainNote[];
};

const chosen = (items: Item[], ids: Value | undefined) =>
  Array.isArray(ids) ? ids.flatMap((id) => items.find((item) => item.id === id) ?? []) : [];

function Intro({ values, master, stack }: { values: Record<string, Value>; master: MasterData; stack: ReactNode }) {
  return (
    <section aria-labelledby="intro-h" className="pt-[clamp(4rem,12vw,7rem)]">
      <p className="font-mono text-sm/[1.4] text-muted-foreground motion-safe:animate-rise">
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
            {chosen(master.certificates.items, values.certificates).map((certificate) => (
              <p key={certificate.id} className="flex items-center gap-1.5">
                <img src={fileIn(master, certificate)} width="28" height="28" alt="" className="-my-1.75 size-7 flex-none" />
                <Link
                  href={certificate.detail}
                  title={certificate.label}
                  aria-label={certificate.label}
                  className="font-mono text-tiny/none text-muted-foreground hairline">
                  {certificate.short}
                </Link>
              </p>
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

// The home page, drawn from the sections of Home. The admin preview draws the same ones.
export function HomeSections({ home, master, projects, releases, notes }: HomeSectionsProps) {
  const tools = toolsOf(master);

  return home
    .filter(({ hidden }) => !hidden)
    .map(({ id, values }) => {
      const title = String(values.title);
      const count = Number(values.count) || 0;
      const display = values.toolsDisplay as ToolsDisplay;
      const ids = chosen(master.tools.items, values.tools).map((tool) => tool.id);
      const stack = (className: string) =>
        ids.length > 0 && (
          <StackList ids={ids} tools={tools} display={display} label={intro.stackLabel} className={className} />
        );

      switch (id) {
        case "intro":
          return (
            <Intro
              key={id}
              values={values}
              master={master}
              stack={stack("mt-6 motion-safe:animate-rise [animation-delay:0.9s]")}
            />
          );
        case "projects":
          return (
            <Section key={id} id={id} title={title} count={projects.length} after={stack("mt-4")}>
              {projects.map((project) => (
                <ProjectItem
                  key={project.name}
                  project={project}
                  tools={tools}
                  display={display}
                  release={releases.find((release) => release.project === project.name)}
                />
              ))}
            </Section>
          );
        case "announcements":
          return (
            count > 0 && (
              <ReleaseList key={id} title={title} releases={releases.slice(0, count)} after={stack("mt-4")} />
            )
          );
        case "writing":
          return (
            <Section
              key={id}
              id={id}
              title={title}
              count={notes.length}
              after={
                <>
                  <Link
                    href={site.writing}
                    className="mt-4 inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
                    {fill(writing.all, { count: notes.length })}
                  </Link>
                  {stack("mt-4")}
                </>
              }>
              {notes.slice(0, count).map((note) => (
                <NoteItem key={note.slug} note={summaryOf(note, master)} />
              ))}
            </Section>
          );
        default:
          return (
            <Section
              key={id}
              id={id}
              title={title}
              after={
                <>
                  {values.text && (
                    <Paragraph type="secondary" className="mt-4 mb-0 whitespace-pre-line">
                      {values.text}
                    </Paragraph>
                  )}
                  {stack("mt-4")}
                </>
              }
            />
          );
      }
    });
}
