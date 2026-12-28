"use client";
import { Alert, Button, Tag } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Value } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import { slugOf } from "@/lib/fileName";
import { fill } from "@/lib/messages";
import { saveNote } from "@/lib/noteActions";
import type { NoteData, NoteStatus } from "@/lib/noteData";
import { fallbackSeo, noteSeo, seoProblems } from "@/lib/seo";
import { notePath } from "@/lib/site";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { useDraft } from "./DraftProvider";
import { Fields } from "./Fields";
import { RichText } from "./RichText";
import { seoFields } from "./SeoPages";
import { SeoPreview } from "./SeoPreview";

const { common, notes: text, save } = adminMessages;

type Work = { note: NoteData; slug: string; etag?: string };
// Edits that are not saved yet, kept while moving to another screen and back
const unsaved = new Map<string, Work>();
if (typeof window !== "undefined")
  addEventListener("beforeunload", (event) => unsaved.size > 0 && event.preventDefault());

type NoteEditorProps = {
  // Missing for a new note
  slug?: string;
  etag?: string;
  note: NoteData;
  status: NoteStatus;
  others: { value: string; label: string }[];
};

export function NoteEditor({ slug: saved, etag, note: original, status: first, others }: NoteEditorProps) {
  const router = useRouter();
  const { site } = useDraft().seo;
  const key = saved ?? "";
  const [work, setWork] = useState<Work>({ note: original, slug: saved ?? "", etag });
  const [changed, setChanged] = useState(false);
  const [status, setStatus] = useState(first);
  const [busy, setBusy] = useState<"save" | "publish">();
  const [problem, setProblem] = useState("");
  const [ready, setReady] = useState(false);

  // After the first paint: the server knows nothing about them
  useEffect(() => {
    const kept = unsaved.get(key);
    if (kept) {
      setWork(kept);
      setChanged(true);
    }
    setReady(true);
  }, [key]);

  // The browser looks for the section of the address before it is there, and the text pushes it down
  const openSection = () => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  };

  const { note } = work;
  const isLive = status !== "draft";
  const slug = (saved && isLive && saved) || slugOf(work.slug || note.title);
  const page = noteSeo({ ...note, slug });
  const edit = (change: (old: Work) => Work) => {
    setChanged(true);
    setWork((old) => {
      const next = change(old);
      unsaved.set(key, next);
      return next;
    });
  };
  const change = (values: Partial<NoteData>) => edit((old) => ({ ...old, note: { ...old.note, ...values } }));

  const run = async (publish: boolean) => {
    setBusy(publish ? "publish" : "save");
    const result = await saveNote(slug, note, { slug: saved, etag: work.etag }, publish).catch(() => ({
      etag: undefined,
      problem: save.failed,
    }));
    setBusy(undefined);
    setProblem(result.problem ?? "");
    if (result.problem) return;
    unsaved.delete(key);
    setChanged(false);
    setWork((old) => ({ ...old, etag: result.etag }));
    setStatus(publish ? "live" : isLive ? "changed" : "draft");
    if (slug !== saved) router.replace(`/admin/notes/${slug}/`);
  };

  return (
    <AdminScreen
      title={note.title || text.add}
      parent={{ name: text.title, href: "/admin/notes/" }}
      siteHref={isLive ? notePath(slug) : undefined}
      saves="itself"
      actions={
        <>
          <p role="status" className="self-center text-tiny text-muted-foreground">
            {changed ? save.unsaved : text.statuses[status]}
          </p>
          <Button disabled={!changed || Boolean(busy)} loading={busy === "save"} onClick={() => run(false)}>
            {common.save}
          </Button>
          <Button
            type="primary"
            disabled={(!changed && status === "live") || Boolean(busy)}
            loading={busy === "publish"}
            onClick={() => run(true)}>
            {save.publish}
          </Button>
        </>
      }>
      {problem && <Alert type="error" showIcon role="alert" title={problem} className="text-sm" />}
      {ready && (
        <>
          <AdminSection title={common.details}>
            <Fields
              fields={[
                { name: "title", label: text.heading, value: note.title, required: true },
                ...(isLive
                  ? []
                  : [
                      {
                        name: "slug",
                        label: text.slug,
                        value: work.slug,
                        placeholder: slugOf(note.title),
                        hint: fill(text.slugHint, { address: notePath(slug || "…") }),
                      },
                    ]),
                { name: "summary", label: text.summary, value: note.summary },
                { name: "tags", label: text.topics, value: note.tags, from: "topics" },
                { name: "date", label: text.date, value: note.date, day: true },
                { name: "pinned", label: text.pinned, value: note.pinned ?? false, toggle: true },
                {
                  name: "related",
                  label: text.related,
                  value: note.related,
                  options: others,
                  hint: text.relatedHint,
                },
              ]}
              onChange={({ slug, ...values }: Record<string, Value>) =>
                slug === undefined ? change(values) : edit((old) => ({ ...old, slug: String(slug) }))
              }
            />
          </AdminSection>
          <AdminSection title={text.body}>
            <RichText label={text.body} html={note.body} onReady={openSection} onChange={(body) => change({ body })} />
          </AdminSection>
          <div id="seo" className="scroll-mt-32">
            <AdminSection title={text.seo}>
              <div className="mb-5 flex flex-wrap gap-1.5 empty:hidden">
                {seoProblems(page, [page], site).map((found) => (
                  <Tag key={found} color="warning" className="m-0">
                    {found}
                  </Tag>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
                <Fields
                  fields={seoFields(note.seo, fallbackSeo(page, site))}
                  onChange={(values) =>
                    edit((old) => ({ ...old, note: { ...old.note, seo: { ...old.note.seo, ...values } } }))
                  }
                />
                <SeoPreview page={page} site={site} />
              </div>
            </AdminSection>
          </div>
        </>
      )}
    </AdminScreen>
  );
}
