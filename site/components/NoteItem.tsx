import { messages } from "@/constants/messages";
import type { NoteSummary } from "@/types/note";
import { notePath } from "@/utils/paths";
import { fill } from "@/utils/text";
import { Link, Paragraph, Title } from "./antd";
import { Day } from "./Section";

const { details, pinned } = messages.writing;

export function NoteItem({ note, level = 3, hidden = false }: { note: NoteSummary; level?: 2 | 3; hidden?: boolean }) {
  return (
    <li
      className={`rise-in-view group relative border-b border-border py-4.5 ${hidden ? "hidden noscript:list-item" : ""}`}>
      <div className="flex items-baseline justify-between gap-4">
        <Title level={level} className="text-base/normal font-medium">
          <Link
            href={notePath(note.slug)}
            className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-foreground after:absolute after:inset-0">
            {note.title}
          </Link>
        </Title>
        <Day date={note.date} />
      </div>
      <Paragraph type="secondary" className="mt-0.5 mb-0 text-sm/[1.6]">
        {note.summary}
      </Paragraph>
      <p className="mt-2 font-mono text-tiny/[1.4] text-muted-foreground">
        {fill(details, {
          topic: [...(note.pinned ? [pinned] : []), ...note.topics.map(({ label }) => label)].join(" · "),
          minutes: note.minutes,
        })}
      </p>
    </li>
  );
}
