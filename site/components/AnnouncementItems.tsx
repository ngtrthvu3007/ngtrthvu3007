import type { ReactNode } from "react";
import type { ShownAnnouncement } from "@/types/announcement";
import { AnnouncementItem } from "./AnnouncementItem";
import { Title } from "./antd";

type AnnouncementItemsProps = { title: string; announcements: ShownAnnouncement[]; after?: ReactNode };

export function AnnouncementItems({ title, announcements, after }: AnnouncementItemsProps) {
  return (
    <div className="rise-in-view mt-5 pl-9.5">
      <Title level={3} className="font-mono text-tiny/[1.4] font-normal text-muted-foreground">
        {title}
      </Title>
      <ul>
        {announcements.map(({ id, text, href, date, pinned }) => (
          <AnnouncementItem key={id} label={text} href={href} date={date} pinned={pinned} />
        ))}
      </ul>
      {after}
    </div>
  );
}
