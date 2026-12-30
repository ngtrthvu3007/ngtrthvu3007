import { messages } from "@/constants/messages";
import { patterns } from "@/constants/patterns";
import { Link } from "./antd";
import { Day } from "./Section";

type AnnouncementItemProps = { label: string; href?: string; date: string; pinned?: boolean };

export function AnnouncementItem({ label, href, date, pinned }: AnnouncementItemProps) {
  const isOutside = patterns.outsideLink.test(href ?? "");

  return (
    <li className="flex items-baseline justify-between gap-4 py-1 first:pt-3">
      {href ? (
        <Link
          href={href}
          target={isOutside ? "_blank" : undefined}
          rel={isOutside ? "noopener" : undefined}
          className="text-sm/[1.6] hairline">
          {label}
        </Link>
      ) : (
        <span className="text-sm/[1.6]">{label}</span>
      )}
      <span className="flex-none font-mono text-tiny/none text-muted-foreground">
        {pinned && `${messages.writing.pinned} · `}
        <Day date={date} />
      </span>
    </li>
  );
}
