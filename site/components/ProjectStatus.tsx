import type { ReactNode } from "react";
import type { Project, Release, Stage } from "@/lib/content";
import { messages } from "@/lib/messages";

const ring = { cx: 8, cy: 8, r: 6.25, fill: "none", stroke: "currentColor", strokeWidth: 1.5 };

const icons: Record<Stage, ReactNode> = {
  released: (
    <>
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path
        className="stroke-background"
        d="m5 8.2 2.1 2.1L11 6.2"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  beta: (
    <>
      <circle {...ring} />
      <circle cx="8" cy="8" r="3" fill="currentColor" />
    </>
  ),
  building: (
    <path
      d="M5 4.5 1.5 8 5 11.5M11 4.5 14.5 8 11 11.5M9.25 3.25l-2.5 9.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  soon: (
    <>
      <circle {...ring} />
      <path
        d="M8 4.75V8l2.25 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

export function ProjectStatus({ project, release }: { project: Project; release?: Release }) {
  const planned = project.stage ?? "building";
  const stage = release ? (release.prerelease ? "beta" : "released") : planned;

  return (
    <span className="inline-flex flex-none items-center gap-2 font-mono text-tiny/none text-muted-foreground">
      <svg className="size-3.5 text-primary" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        {icons[stage]}
      </svg>
      {release?.version ?? messages.projects[planned]}
    </span>
  );
}
