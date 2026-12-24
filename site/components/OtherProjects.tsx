import { messages } from "@/lib/messages";
import { readProjects } from "@/lib/projects";
import { projectPath } from "@/lib/site";
import { Link, Paragraph, Title } from "./antd";
import { ProjectPart } from "./ProjectPart";

export async function OtherProjects({ name }: { name: string }) {
  const projects = await readProjects();
  const position = projects.findIndex((project) => project.name === name);
  const others = [...projects.slice(position + 1), ...projects.slice(0, position)].slice(0, 2);

  return (
    <ProjectPart title={messages.projects.others}>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-6 max-sm:grid-cols-1">
        {others.map((project) => (
          <li key={project.name} className="border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <img
                src={`/projects/${project.name}.svg`}
                width="24"
                height="24"
                alt=""
                loading="lazy"
                className="size-6 rounded-md"
              />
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
        ))}
      </ul>
    </ProjectPart>
  );
}
