import { emptySeo } from "@/constants/seo";
import type { MasterData } from "@/types/masterData";
import type { Project } from "@/types/project";
import { withoutHidden } from "./items";

// Hidden, so that publishing something else does not put a half-written project on the site
export function newProject(name: string): Project {
  return {
    name,
    hidden: true,
    kind: "app",
    stage: "building",
    headline: "",
    summary: "",
    stack: [],
    links: [],
    body: "",
    seo: emptySeo,
  };
}

export function projectLinks({ links }: Project) {
  return withoutHidden(links).map(({ id, values }) => ({
    id,
    label: String(values.title),
    href: String(values.href),
    action: String(values.action ?? ""),
  }));
}

// The version of the others is not looked up: they have nothing to download yet
export function hasReleases({ stage }: Project) {
  return stage === "released" || stage === "beta";
}

export function findStage({ stages }: MasterData, wanted?: string) {
  return stages.items.find(({ id }) => id === wanted);
}

function findKind({ kinds }: MasterData, wanted?: string) {
  return kinds.items.find(({ id }) => id === wanted);
}

export function closingText(master: MasterData, project: Project) {
  const stage = findStage(master, project.stage);
  const kind = findKind(master, project.kind);

  return stage?.detail || kind?.detail || "{name}";
}
