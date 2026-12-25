import type { Project, Release } from "@/lib/content";
import { messages } from "@/lib/messages";

export function ProjectStatus({ project, release }: { project: Project; release?: Release }) {
  const planned = project.stage ?? "building";
  const stage = release ? (release.prerelease ? "beta" : "released") : planned;

  return (
    <span className="inline-flex flex-none items-center gap-2 font-mono text-tiny/none text-muted-foreground">
      <img src={`/stages/${stage}.svg`} width="14" height="14" alt="" className="size-3.5" />
      {release?.version ?? messages.projects[planned]}
    </span>
  );
}
