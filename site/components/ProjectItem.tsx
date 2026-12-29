import { messages } from "@/constants/messages";
import type { MasterData } from "@/types/masterData";
import type { Project, Release } from "@/types/project";
import type { ToolsDisplay } from "@/types/tools";
import { findImageFile, listTools } from "@/utils/masterData";
import { projectLinks } from "@/utils/project";
import { projectPath } from "@/utils/page";
import { Link, Paragraph, Title } from "./antd";
import { ProjectStatus } from "./ProjectStatus";
import { StackList } from "./StackList";

type ProjectItemProps = { project: Project; master: MasterData; display: ToolsDisplay; release?: Release };

export function ProjectItem({ project, release, master, display }: ProjectItemProps) {
  const icon = findImageFile(master, project);

  return (
    <li className="rise-in-view grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3.5 border-b border-border py-4.5">
      {icon ? (
        <img src={icon} width="24" height="24" alt="" loading="lazy" className="size-6 rounded-md" />
      ) : (
        <span />
      )}
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <Title level={3} className="text-base/normal font-medium">
            <Link
              href={projectPath(project.name)}
              className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-foreground">
              {project.name}
            </Link>
          </Title>
          <ProjectStatus project={project} master={master} release={release} />
        </div>
        <Paragraph type="secondary" className="mt-0.5 mb-0 text-sm/[1.6]">
          {project.summary}
        </Paragraph>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <StackList
            ids={project.stack}
            label={messages.projects.stackLabel}
            tools={listTools(master)}
            display={display}
          />
          <ul className="flex flex-wrap gap-x-4">
            {projectLinks(project).map((link) => (
              <li key={link.id}>
                <Link
                  href={link.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${link.label}, ${project.name}`}
                  className="inline-block py-1.5 text-tiny/[1.4] hairline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
