import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { Title } from "./antd";

const day = new Intl.DateTimeFormat(messages.locale.date, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});
export const Day = ({ date }: { date: string }) => (
  <time dateTime={date} className="font-mono text-tiny/none whitespace-nowrap text-muted-foreground">
    {day.format(new Date(date))}
  </time>
);

type SectionProps = {
  id: string;
  title: string;
  count?: number;
  after?: ReactNode;
  children?: ReactNode;
};

export function Section({ id, title, count, after, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-[clamp(3.5rem,9vw,5rem)]">
      <Title
        level={2}
        id={`${id}-h`}
        className="rise-in-view flex items-baseline gap-3 border-b border-border pb-3 text-base/[1.7] font-medium">
        {title}
        {count && <span className="font-mono text-tiny/none font-normal text-muted-foreground">{count}</span>}
      </Title>
      {children && <ul>{children}</ul>}
      {after}
    </section>
  );
}
