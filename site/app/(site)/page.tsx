import type { Metadata } from "next";
import { Link, Paragraph, Title } from "@/components/antd";
import { AvatarCard } from "@/components/AvatarCard";
import { JsonLd } from "@/components/JsonLd";
import { NoteItem } from "@/components/NoteItem";
import { ProjectItem } from "@/components/ProjectItem";
import { ReleaseList } from "@/components/ReleaseList";
import { Section } from "@/components/Section";
import { StackList } from "@/components/StackList";
import { TypedText } from "@/components/TypedText";
import { site } from "@/constants/site";
import { stack } from "@/lib/content";
import { fill, messages } from "@/lib/messages";
import { pageMetadata } from "@/lib/metadata";
import { readNotes } from "@/lib/notes";
import { readProjects } from "@/lib/projects";
import { getReleases } from "@/lib/releases";
import { getSettings } from "@/lib/settings";

const { intro, locale, meta } = messages;

export const metadata: Metadata = pageMetadata(meta.title, meta.description, "/");

const jsonLd = {
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      url: `${site.url}/`,
      inLanguage: locale.lang,
      publisher: { "@id": `${site.url}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#page`,
      name: meta.title,
      url: `${site.url}/`,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: { "@id": `${site.url}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.author,
      alternateName: ["Vũ", "Vincent", "ngtrthvu"],
      jobTitle: meta.jobTitle,
      url: `${site.url}/`,
      image: `${site.url}/img/avatar.webp`,
      sameAs: [site.github, site.linkedin],
    },
  ],
};

export default async function Home() {
  const { announcementCount, homeNoteCount } = await getSettings();
  const projects = await readProjects();
  const releases = await getReleases(announcementCount);
  const notes = await readNotes();

  return (
    <>
      <JsonLd data={jsonLd} />

      <section aria-labelledby="intro-h" className="pt-[clamp(4rem,12vw,7rem)]">
        <p className="font-mono text-sm/[1.4] text-muted-foreground motion-safe:animate-rise">
          <span className="text-primary">ngtrthvu</span> ~ % whoami
        </p>
        <div className="mt-5 flex items-center gap-10">
          <AvatarCard />
          <div>
            <Title id="intro-h" className="text-name/[1.05] font-medium tracking-[-0.04em]">
              <TypedText text={intro.greeting} />
            </Title>
            <p className="mt-1.5 font-mono text-tiny/[1.4] text-muted-foreground motion-safe:animate-rise [animation-delay:0.5s]">
              {intro.say}
            </p>
            <p className="mt-2.5 flex items-center gap-2.5 font-mono text-tiny/none text-muted-foreground motion-safe:animate-rise [animation-delay:0.6s]">
              <svg className="rounded-xs" viewBox="0 0 30 20" width="21" height="14" aria-hidden="true">
                <rect className="fill-flag-red" width="30" height="20" />
                <polygon
                  className="fill-flag-yellow"
                  points="15,4 16.35,8.15 20.71,8.15 17.18,10.71 18.53,14.85 15,12.29 11.47,14.85 12.82,10.71 9.29,8.15 13.65,8.15"
                />
              </svg>
              {intro.madeIn}
            </p>
          </div>
        </div>
        <Paragraph type="secondary" className="mt-6 mb-0 motion-safe:animate-rise [animation-delay:0.65s]">
          {intro.whoBefore}
          <Link href={site.awsCertificate} title={intro.awsTitle} className="hairline">
            {intro.awsLink}
          </Link>
          {intro.whoAfter}
        </Paragraph>
        <Paragraph type="secondary" className="mt-4 mb-0 motion-safe:animate-rise [animation-delay:0.8s]">
          {intro.work} {intro.cvBefore}{" "}
          <Link href={site.cv} className="hairline">
            {intro.cvLink}
          </Link>
          .
        </Paragraph>
        <StackList
          tools={stack}
          label={intro.stackLabel}
          className="mt-6 motion-safe:animate-rise [animation-delay:0.9s]"
        />
      </section>

      <Section
        id="projects"
        title={messages.projects.title}
        count={projects.length}
        after={announcementCount > 0 && <ReleaseList releases={releases.slice(0, announcementCount)} />}>
        {projects.map((project) => (
          <ProjectItem
            key={project.name}
            project={project}
            release={releases.find((release) => release.project === project.name)}
          />
        ))}
      </Section>

      <Section
        id="writing"
        title={messages.writing.title}
        count={notes.length}
        after={
          <Link
            href={site.writing}
            className="mt-4 inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
            {fill(messages.writing.all, { count: notes.length })}
          </Link>
        }>
        {notes.slice(0, homeNoteCount).map((note) => (
          <NoteItem key={note.slug} note={note} />
        ))}
      </Section>
    </>
  );
}
