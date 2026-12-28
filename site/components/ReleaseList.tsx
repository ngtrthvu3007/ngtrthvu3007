import type { ReactNode } from "react";
import type { Release } from "@/lib/content";
import { fill, messages } from "@/lib/messages";
import { Title } from "./antd";
import { ReleaseItem } from "./ReleaseItem";

const { announcements } = messages;

type ReleaseListProps = { title: string; releases: Release[]; after?: ReactNode };

export function ReleaseList({ title, releases, after }: ReleaseListProps) {
  return (
    <div className="rise-in-view mt-5 pl-9.5">
      <Title level={3} className="font-mono text-tiny/[1.4] font-normal text-muted-foreground">
        {title}
      </Title>
      <ul>
        {releases.map((release) => (
          <ReleaseItem
            key={`${release.project}-${release.version}`}
            release={release}
            label={fill(announcements.released, { project: release.project, version: release.version })}
          />
        ))}
      </ul>
      {after}
    </div>
  );
}
