import type { MasterData } from "@/types/masterData";
import type { Project, Release } from "@/types/project";
import { fileIn } from "@/utils/masterData";
import { stageOf } from "@/utils/project";

type ProjectStatusProps = { project: Project; master: MasterData; release?: Release };

export function ProjectStatus({ project, master, release }: ProjectStatusProps) {
  const stage = stageOf(master, release ? (release.prerelease ? "beta" : "released") : project.stage);
  const icon = stage && fileIn(master, stage);

  return (
    <span className="inline-flex flex-none items-center gap-2 font-mono text-tiny/none text-muted-foreground">
      {icon && <img src={icon} width="14" height="14" alt="" className="size-3.5" />}
      {release?.version ?? stage?.label}
    </span>
  );
}
