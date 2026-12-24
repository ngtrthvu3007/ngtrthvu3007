"use client";
import { Badge } from "antd";
import { adminMessages } from "@/lib/adminMessages";
import type { Note } from "@/lib/notes";

const colors = { published: "var(--fuse-primary)", draft: "var(--fuse-input)" };

export const NoteStatus = ({ status }: { status: Note["status"] }) => (
  <Badge
    color={colors[status]}
    text={<span className="font-mono text-tiny text-muted-foreground">{adminMessages.notes[status]}</span>}
    className="whitespace-nowrap"
  />
);
