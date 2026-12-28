import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { saveNote } from "@/lib/noteActions";
import type { NoteData, NoteWork, OpenedNote } from "@/types/note";
import type { SeoValues } from "@/types/seo";
import { slugOf } from "@/utils/fileName";

const { save: text } = adminMessages;

// Edits that are not saved yet, kept while moving to another screen and back
const unsaved = new Map<string, NoteWork>();
if (typeof window !== "undefined")
  addEventListener("beforeunload", (event) => unsaved.size > 0 && event.preventDefault());

export function useNoteEditor({ slug: saved, etag, note: original, status: first }: OpenedNote) {
  const router = useRouter();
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
    if (isChanged) unsaved.set(key.current, next);
    else unsaved.delete(key.current);
  };

  // After the first paint: the server knows nothing about them
  useEffect(() => {
    const kept = unsaved.get(key.current);
    if (kept) show(kept, true);
    setReady(true);
  }, []);

  const isLive = status !== "draft";
  const slug = (saved && isLive && saved) || slugOf(work.slug || work.note.title);

  const change = (values: Partial<NoteData>) =>
    show({ ...latest.current, note: { ...latest.current.note, ...values } }, true);
  const changeSeo = (values: Partial<SeoValues>) => change({ seo: { ...latest.current.note.seo, ...values } });
  const changeSlug = (typed: string) => show({ ...latest.current, slug: typed }, true);

  const run = async (publish: boolean) => {
    const sent = latest.current;
    setBusy(publish ? "publish" : "save");
    const result = await saveNote(slug, sent.note, { slug: saved, etag: sent.etag }, publish).catch(() => ({
      etag: undefined,
      problem: text.failed,
    }));
    setBusy(undefined);
    setProblem(result.problem ?? "");
    if (result.problem) return;

    // What was typed during the save is not saved. A new address takes it along.
    const typedSince = latest.current !== sent;
    unsaved.delete(key.current);
    key.current = slug;
    show({ ...latest.current, etag: result.etag }, typedSince);
    setStatus(publish ? "live" : isLive ? "changed" : "draft");
    if (slug !== saved) router.replace(`/admin/notes/${slug}/`);
    // Or Back shows this note as it was before the save
    router.refresh();
  };

  return {
    note: work.note,
    typedSlug: work.slug,
    ...{ slug, status, isLive, changed, busy, problem, ready },
    ...{ change, changeSeo, changeSlug },
    save: () => run(false),
    publish: () => run(true),
  };
}
