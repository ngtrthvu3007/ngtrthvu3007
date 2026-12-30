import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementItem } from "@/components/AnnouncementItem";
import { Link, Paragraph, Title } from "@/components/antd";
import { JsonLd } from "@/components/JsonLd";
import { OtherProjects } from "@/components/OtherProjects";
import { ProjectActions } from "@/components/ProjectActions";
import { ProjectPart } from "@/components/ProjectPart";
import { ProjectStatus } from "@/components/ProjectStatus";
import { Prose } from "@/components/Prose";
import { SiteShell } from "@/components/SiteShell";
import { StackList } from "@/components/StackList";
import { toolsDisplay } from "@/constants/content";
import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import { getProjectReleases } from "@/lib/releases";
import { getSiteData } from "@/lib/siteStore";
import { releaseAddress } from "@/utils/announcements";
import { withoutHidden } from "@/utils/items";
import { findImageFile, listTools } from "@/utils/masterData";
import { projectPath } from "@/utils/page";
import { closingText, hasReleases } from "@/utils/project";
import { authorData, breadcrumbData, pageMetadata, projectSeo } from "@/utils/seo";
import { fillText } from "@/utils/text";

type ProjectPageProps = { params: Promise<{ name: string }> };

const { projects: text } = messages;

const releaseCount = 3;

// A project published after the build gets its page on the first visit
export async function generateStaticParams() {
  const { projects } = await getSiteData();

  return withoutHidden(projects).map(({ name }) => ({ name }));
}

async function readProject({ params }: ProjectPageProps) {
  const { name } = await params;
  const { projects } = await getSiteData();

  const shownProjects = withoutHidden(projects);
  const project = shownProjects.find((other) => other.name === name) ?? notFound();

  return { project, projects: shownProjects };
}

export async function generateMetadata(props: ProjectPageProps): Promise<Metadata> {
  const { seo } = await getSiteData();
  const { project } = await readProject(props);

  return pageMetadata(projectSeo(project), seo);
}

export default async function ProjectPage(props: ProjectPageProps) {
  const { project, projects } = await readProject(props);
  const { name, headline, summary, stack, body } = project;
  const { seo, master } = await getSiteData();
  const releases = hasReleases(project) ? await getProjectReleases(name, releaseCount) : [];
  const icon = findImageFile(master, project);

  return (
    <SiteShell>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              name,
              description: project.seo.description || summary,
              url: site.url + projectPath(name),
              codeRepository: `${site.github}/${name}`,
              author: authorData(seo),
            },
            breadcrumbData(seo, [
              { name: text.title, path: site.projects },
              { name, path: projectPath(name) },
            ]),
          ],
        }}
      />

      <article className="pt-[clamp(1.75rem,4vw,2.75rem)]">
        <Link
          href={site.projects}
          className="inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hover:text-foreground">
          {text.back}
        </Link>

        <div className="mt-5 flex items-center gap-3">
          {icon && <img src={icon} width="32" height="32" alt="" className="size-8 rounded-lg" />}
          <p className="mr-auto text-lg/[1.3] font-medium tracking-[-0.01em]">{name}</p>
          <ProjectStatus project={project} master={master} release={releases[0]} />
        </div>
        <Title className="mt-5 text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em] text-balance">
          {headline}
        </Title>
        <Paragraph type="secondary" className="mt-4 mb-0 text-pretty">
          {summary}
        </Paragraph>
        <ProjectActions project={project} />
        <Prose html={body} />
        {stack.length > 0 && (
          <StackList
            ids={stack}
            tools={listTools(master)}
            label={text.stackLabel}
            display={toolsDisplay.outro}
            className="mt-6"
          />
        )}

        {releases.length > 0 && (
          <ProjectPart title={text.releases}>
            <ul>
              {releases.map((release) => (
                <AnnouncementItem
                  key={release.version}
                  label={release.version}
                  href={releaseAddress(release)}
                  date={release.date}
                />
              ))}
            </ul>
            <Link
              href={`${site.github}/${name}/releases`}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-block py-1 font-mono text-tiny/[1.4] text-muted-foreground hairline hover:text-foreground">
              {text.allReleases}
            </Link>
          </ProjectPart>
        )}
        <ProjectPart title={fillText(closingText(master, project), { name })}>
          <Paragraph type="secondary" className="mb-4 text-pretty">
            {text.feedback}
          </Paragraph>
          <ProjectActions project={project} />
        </ProjectPart>
        {projects.length > 1 && (
          <ProjectPart title={text.others}>
            <OtherProjects name={name} projects={projects} master={master} />
          </ProjectPart>
        )}
      </article>
    </SiteShell>
  );
}
