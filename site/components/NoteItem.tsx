import { messages } from "@/constants/messages";
import type { NoteSummary } from "@/types/note";
import { notePath } from "@/utils/page";
import { fillText } from "@/utils/text";
import { Link, Paragraph, Title } from "./antd";
import { Day } from "./Section";

const { details, pinned } = messages.writing;

type NoteItemProps = { note: NoteSummary; level?: 2 | 3; hidden?: boolean };

export function NoteItem({ note, level = 3, hidden = false }: NoteItemProps) {
  const topicLabels = note.topics.map(({ label }) => label);
  const labels = note.pinned ? [pinned].concat(topicLabels) : topicLabels;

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
        {fillText(details, { topic: labels.join(" · "), minutes: note.minutes })}
      </p>
    </li>
  );
}
