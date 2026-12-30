import { useEffect, useRef, useState } from "react";
import { useNotes } from "@/components/admin/NotesProvider";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { saveNote } from "@/lib/noteActions";
import type { NoteData, NoteResult, NoteWork, OpenedNote } from "@/types/note";
import type { SeoValues } from "@/types/seo";
import { pack } from "@/utils/pack";
import { slugOf } from "@/utils/slug";

const { save: text } = adminMessages;

// Edits that are not saved yet, kept while moving to another screen and back
const unsaved = new Map<string, NoteWork>();

function warnBeforeLeaving(event: BeforeUnloadEvent) {
  if (unsaved.size > 0) event.preventDefault();
}

if (typeof window !== "undefined") {
  addEventListener("beforeunload", warnBeforeLeaving);
}

export function useNoteEditor({ slug: saved, etag, note: original, status: first }: OpenedNote) {
  const { keepNote } = useNotes();
  const [work, setWork] = useState<NoteWork>({ note: original, slug: saved ?? "", etag });
  const [changed, setChanged] = useState(false);
  const [status, setStatus] = useState(first);
  const [busy, setBusy] = useState<"save" | "publish">();
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState(false);
  // The newest edits and where they are kept, also for a save that started a few letters ago
  const latest = useRef(work);
  const key = useRef(saved ?? "");

  const show = (next: NoteWork, isChanged: boolean) => {
    latest.current = next;
    setWork(next);
    setChanged(isChanged);

    if (isChanged) {
      unsaved.set(key.current, next);
    } else {
      unsaved.delete(key.current);
    }
  };

  // After the first paint: the server knows nothing about them
  // biome-ignore lint/correctness/useExhaustiveDependencies: only once
  useEffect(() => {
    const kept = unsaved.get(key.current);

    if (kept) show(kept, true);

    setReady(true);
  }, []);

  const isLive = status !== "draft";
  // The address of a note on the site cannot change
  const slug = saved && isLive ? saved : slugOf(work.slug || work.note.title);

  const change = (values: Partial<NoteData>) => {
    const note = { ...latest.current.note, ...values };

    show({ ...latest.current, note }, true);
  };

  const changeSeo = (values: Partial<SeoValues>) => {
    const seo = { ...latest.current.note.seo, ...values };

    change({ seo });
  };

  const changeSlug = (typed: string) => {
    show({ ...latest.current, slug: typed }, true);
  };

  const send = async (publish: boolean) => {
    const sent = latest.current;
    const origin = { slug: saved, etag: sent.etag };

    setBusy(publish ? "publish" : "save");

    const failed: NoteResult = { problem: text.failed };
    const result = await saveNote(slug, pack(sent.note), origin, publish).catch(() => failed);

    setBusy(undefined);
    setProblem(result.problem ?? "");

    if (result.problem) return;

    // What was typed during the save is not saved. A new address takes it along.
    const typedSince = latest.current !== sent;

    unsaved.delete(key.current);
    key.current = slug;
    show({ ...latest.current, etag: result.etag }, typedSince);

    if (publish) {
      setStatus("live");
    } else if (isLive) {
      setStatus("changed");
    }

    // Or Back shows this note as it was before the save
    keepNote(slug, result, saved);

    if (slug !== saved) history.replaceState(null, "", `${adminPath}notes/${slug}/`);
  };

  return {
    note: work.note,
    typedSlug: work.slug,
    slug,
    status,
    isLive,
    changed,
    busy,
    problem,
    ready,
    change,
    changeSeo,
    changeSlug,
    save: () => send(false),
    publish: () => send(true),
  };
}
