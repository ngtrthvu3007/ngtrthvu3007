"use client";
import { Alert } from "antd";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { adminData } from "@/constants/adminPath";
import type { NamedNote, NoteResult, SavedNote } from "@/types/note";
import type { Release } from "@/types/project";
import { readAdminData } from "@/utils/browser";
import { liveNotes, toPlainNote } from "@/utils/note";
import { Loading } from "./Loading";

type NotesControl = {
  notes: Map<string, SavedNote>;
  // The texts are there too
  complete: boolean;
  failed: boolean;
  releases: Release[];
  // After a save. A note that got another address leaves the old one.
  keepNote: (slug: string, result: NoteResult, oldSlug?: string) => void;
};

const NotesContext = createContext<NotesControl | null>(null);

// The screens open without the texts of the notes and the releases on GitHub, and get them a moment later
export function NotesProvider({ initial, children }: { initial: NamedNote[]; children: ReactNode }) {
  const [notes, setNotes] = useState(() => new Map(initial));
  const [complete, setComplete] = useState(false);
  const [failed, setFailed] = useState(false);
  const [releases, setReleases] = useState<Release[]>([]);

  useEffect(() => {
    const showNotes = (all: NamedNote[]) => {
      setNotes(new Map(all));
      setComplete(true);
    };

    readAdminData<NamedNote[]>(`${adminData}notes/`)
      .then(showNotes)
      .catch(() => setFailed(true));

    // The previews can do without them
    readAdminData<Release[]>(`${adminData}releases/`)
      .then(setReleases)
      .catch(() => undefined);
  }, []);

  const keepNote: NotesControl["keepNote"] = (slug, { file, etag }, oldSlug = slug) => {
    if (!file) return;

    setNotes((old) => {
      const next = new Map(old);
      next.delete(oldSlug);

      return next.set(slug, { ...file, etag });
    });
  };

  return <NotesContext value={{ notes, complete, failed, releases, keepNote }}>{children}</NotesContext>;
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) throw new Error("useNotes needs NotesProvider");
  return context;
}

// What the admin draws in blocks and previews, but does not edit there
export function useServerContent() {
  const { notes, releases } = useNotes();

  return { releases, notes: liveNotes(notes).map(toPlainNote) };
}

// For the screens that need the texts
export function WithNoteTexts({ children }: { children: ReactNode }) {
  const { complete, failed } = useNotes();

  if (failed) return <Alert type="error" showIcon role="alert" title={adminMessages.loadFailed} />;

  return complete ? children : <Loading />;
}
