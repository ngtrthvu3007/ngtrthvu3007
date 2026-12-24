import type { Release } from "@/lib/content";
import { fill, messages } from "@/lib/messages";
import { Title } from "./antd";
import { ReleaseItem } from "./ReleaseItem";

const { announcements } = messages;

export function ReleaseList({ releases }: { releases: Release[] }) {
  return (
    <div className="rise-in-view mt-5 pl-9.5">
      <Title level={3} className="font-mono text-tiny/[1.4] font-normal text-muted-foreground">
        {announcements.title}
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
    </div>
  );
}
