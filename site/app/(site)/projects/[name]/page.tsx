import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link, Paragraph, Title } from "@/components/antd";
import { CodeBlock } from "@/components/CodeBlock";
import { JsonLd } from "@/components/JsonLd";
import { OtherProjects } from "@/components/OtherProjects";
import { ProjectActions } from "@/components/ProjectActions";
import { ProjectFeatures } from "@/components/ProjectFeatures";
import { ProjectMedia } from "@/components/ProjectMedia";
import { ProjectPart } from "@/components/ProjectPart";
import { ProjectStatus } from "@/components/ProjectStatus";
import { ReleaseItem } from "@/components/ReleaseItem";
import { StackList } from "@/components/StackList";
import { site } from "@/constants/site";
import { projects, toolsDisplay } from "@/lib/content";
import { toolsOf } from "@/lib/masterData";
import { fill, messages } from "@/lib/messages";
import { pageMetadata } from "@/lib/metadata";
import { getProjectReleases } from "@/lib/releases";
import { projectSeo } from "@/lib/seo";
import { author, breadcrumb, projectPath } from "@/lib/site";
import { getSiteData } from "@/lib/siteStore";

type ProjectPageProps = { params: Promise<{ name: string }> };

const { projects: text } = messages;

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ name }) => ({ name }));

async function readProject({ params }: ProjectPageProps) {
  const { name } = await params;
  return projects.find((project) => project.name === name) ?? notFound();
}

export async function generateMetadata(props: ProjectPageProps): Promise<Metadata> {
  const { seo } = await getSiteData();
  return pageMetadata(projectSeo(await readProject(props)), seo);
}

export default async function ProjectPage(props: ProjectPageProps) {
  const project = await readProject(props);
  const { name, kind, headline, description, links, stack, install, media, intro, features, outro } = project;
  const { seo, master } = await getSiteData();
  const releases = project.stage ? [] : await getProjectReleases(name, 3);

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              name,
              description,
              url: site.url + projectPath(name),
              codeRepository: `${site.github}/${name}`,
              author: author(seo),
            },
            breadcrumb(seo, [{ name, path: projectPath(name) }]),
          ],
        }}
      />

      <article className="pt-[clamp(1.75rem,4vw,2.75rem)]">
        <Link
          href="/#projects"
          className="inline-block py-2 font-mono text-tiny/[1.4] text-muted-foreground hover:text-foreground">
          {text.back}
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <img src={`/projects/${name}.svg`} width="32" height="32" alt="" className="size-8 rounded-lg" />
          <p className="mr-auto text-lg/[1.3] font-medium tracking-[-0.01em]">{name}</p>
          <ProjectStatus project={project} release={releases[0]} />
        </div>
        <Title className="mt-5 text-[clamp(1.875rem,5.5vw,2.75rem)]/[1.12] font-medium tracking-[-0.035em] text-balance">
          {headline}
        </Title>
        <Paragraph type="secondary" className="mt-4 mb-0 text-pretty">
          {description}
        </Paragraph>
        <ProjectActions links={links} />
        {install && <CodeBlock code={install} />}
        {media && (
          <div className="mt-8">
            <ProjectMedia media={media} />
          </div>
        )}

        <ProjectPart title={intro.title} paragraphs={intro.paragraphs} />
        <ProjectFeatures features={features} />
        <ProjectPart title={outro.title} paragraphs={outro.paragraphs}>
          <StackList
            ids={stack}
            tools={toolsOf(master)}
            label={text.stackLabel}
            display={toolsDisplay.outro}
            className="mt-6"
          />
        </ProjectPart>

        {releases.length > 0 && (
          <ProjectPart title={text.releases}>
            <ul>
              {releases.map((release) => (
                <ReleaseItem key={release.version} release={release} label={release.version} />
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

        <ProjectPart title={fill(text.closing[project.stage ?? kind], { name })} paragraphs={[text.feedback]}>
          <ProjectActions links={links} />
        </ProjectPart>
        <OtherProjects name={name} />
      </article>
    </>
  );
}
