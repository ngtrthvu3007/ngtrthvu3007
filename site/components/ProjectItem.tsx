import type { ComponentProps } from "react";
import type { Project, Release } from "@/lib/content";
import { messages } from "@/lib/messages";
import { projectPath } from "@/lib/site";
import { Link, Paragraph, Title } from "./antd";
import { ProjectStatus } from "./ProjectStatus";
import { StackList } from "./StackList";

type ProjectItemProps = Pick<ComponentProps<typeof StackList>, "tools" | "display"> & {
  project: Project;
  release?: Release;
};

export function ProjectItem({ project, release, tools, display }: ProjectItemProps) {
  return (
    <li className="rise-in-view grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3.5 border-b border-border py-4.5">
      <img
        src={`/projects/${project.name}.svg`}
        width="24"
        height="24"
        alt=""
        loading="lazy"
        className="size-6 rounded-md"
      />
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <Title level={3} className="text-base/normal font-medium">
            <Link
              href={projectPath(project.name)}
              className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-foreground">
              {project.name}
            </Link>
          </Title>
          <ProjectStatus project={project} release={release} />
        </div>
        <Paragraph type="secondary" className="mt-0.5 mb-0 text-sm/[1.6]">
          {project.summary}
        </Paragraph>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <StackList ids={project.stack} label={messages.projects.stackLabel} tools={tools} display={display} />
          <ul className="flex flex-wrap gap-x-4">
            {project.links.map((link) => (
              <li key={link.label}>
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
