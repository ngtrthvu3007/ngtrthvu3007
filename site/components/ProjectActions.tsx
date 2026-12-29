import type { Project } from "@/types/project";
import { projectLinks } from "@/utils/project";
import { Button, Link } from "./antd";

export function ProjectActions({ project }: { project: Project }) {
  const links = projectLinks(project);
  const main = links.find((link) => link.action);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      {main && (
        <Button
          type="primary"
          className="h-11 px-5"
          href={main.href}
          target="_blank"
          rel="noopener"
          icon="↗"
          iconPlacement="end">
          {main.action}
        </Button>
      )}
      <ul className="flex flex-wrap gap-x-5">
        {links
          .filter((link) => link !== main)
          .map((link) => (
            <li key={link.id}>
              <Link href={link.href} target="_blank" rel="noopener" className="inline-block py-2 hairline">
                {link.label}
              </Link>
            </li>
          ))}
      </ul>
    </div>
  );
}
