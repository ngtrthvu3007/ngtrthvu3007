import type { OriginalProject, Project } from "@/types/project";
import type { SeoValues } from "@/types/seo";
import { originalProjects } from "./content";
import { emptySeo } from "./seo";

function toLink({ label, href, action = "" }: OriginalProject["links"][number]) {
  return { id: label, values: { title: label, href, action } };
}

function toSeo({ name, tagline, description, imageAlt }: OriginalProject): SeoValues {
  const seo = { ...emptySeo, title: `${name}: ${tagline}`, description };

  if (!imageAlt) return seo;

  return { ...seo, image: `/img/projects/${name}.jpg`, imageAlt };
}

function toProject(original: OriginalProject): Project {
  return {
    name: original.name,
    icon: original.name,
    kind: original.kind,
    stage: original.stage ?? "released",
    headline: original.headline,
    summary: original.summary,
    stack: original.stack,
    links: original.links.map(toLink),
    body: original.body,
    seo: toSeo(original),
  };
}

export const firstProjects = originalProjects.map(toProject);
