import type { Project } from "@/types/project";
import { originalProjects } from "./content";
import { emptySeo } from "./seo";

export const firstProjects = originalProjects.map(
  ({ tagline, description, imageAlt, stage = "released", links, ...project }): Project => ({
    ...project,
    icon: project.name,
    stage,
    links: links.map(({ label, href, action = "" }) => ({ id: label, values: { title: label, href, action } })),
    seo: {
      ...emptySeo,
      title: `${project.name}: ${tagline}`,
      description,
      ...(imageAlt && { image: `/img/projects/${project.name}.jpg`, imageAlt }),
    },
  }),
);
