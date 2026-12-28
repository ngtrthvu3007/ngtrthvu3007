import { emptySeo } from "@/constants/seo";
import type { Item } from "@/types/item";
import type { MasterData } from "@/types/masterData";
import type { Project } from "@/types/project";
import { shown } from "./items";

// Hidden, so that publishing something else does not put a half-written project on the site
export const newProject = (name: string): Project => ({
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
});

export const linksOf = ({ links }: Project) =>
  shown(links).map(({ id, values }) => ({
    id,
    label: String(values.title),
    href: String(values.href),
    action: String(values.action ?? ""),
  }));

// The version of the others is not looked up: they have nothing to download yet
export const hasReleases = ({ stage }: Project) => stage === "released" || stage === "beta";

const itemOf = (items: Item[], wanted?: string) => items.find(({ id }) => id === wanted);

export const stageOf = ({ stages }: MasterData, id?: string) => itemOf(stages.items, id);

export const closingOf = (master: MasterData, { kind, stage }: Project) =>
  stageOf(master, stage)?.detail || itemOf(master.kinds.items, kind)?.detail || "{name}";
