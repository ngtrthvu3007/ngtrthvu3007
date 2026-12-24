import "server-only";
import { cache } from "react";
import { defaultProjects, type Project } from "./content";
import { readJson } from "./storage";

export const projectsKey = "content/projects.json";

export const readStoredProjects = cache(async () => {
  const stored = await readJson<Project[]>(projectsKey);
  const saved = stored?.value ?? [];
  const missing = defaultProjects.filter(({ name }) => !saved.some((project) => project.name === name));
  return { projects: [...saved, ...missing], version: stored?.version ?? null };
});

export const readProjects = async () => (await readStoredProjects()).projects;
