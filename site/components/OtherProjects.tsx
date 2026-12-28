import type { MasterData } from "@/types/masterData";
import type { Project } from "@/types/project";
import { fileIn } from "@/utils/masterData";
import { projectPath } from "@/utils/paths";
import { Link, Paragraph, Title } from "./antd";

type OtherProjectsProps = { name: string; projects: Project[]; master: MasterData };

export function OtherProjects({ name, projects, master }: OtherProjectsProps) {
  const position = projects.findIndex((project) => project.name === name);
  const others = [...projects.slice(position + 1), ...projects.slice(0, position)].slice(0, 2);

  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-6 max-sm:grid-cols-1">
      {others.map((project) => {
        const icon = fileIn(master, project);
        return (
          <li key={project.name} className="border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              {icon && <img src={icon} width="24" height="24" alt="" loading="lazy" className="size-6 rounded-md" />}
              <Title level={3} className="text-base/normal font-medium">
                <Link href={projectPath(project.name)} className="hairline">
                  {project.name}
                </Link>
              </Title>
            </div>
            <Paragraph type="secondary" className="mt-2 mb-0 text-sm/[1.6] text-pretty">
              {project.summary}
            </Paragraph>
          </li>
        );
      })}
    </ul>
  );
}
