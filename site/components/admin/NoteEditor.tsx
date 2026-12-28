"use client";
import { Alert, Button } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import { useNoteEditor } from "@/hooks/admin";
import type { Values } from "@/types/item";
import type { OpenedNote } from "@/types/note";
import { slugOf } from "@/utils/fileName";
import { notePath } from "@/utils/paths";
import { noteSeo } from "@/utils/seo";
import { fill } from "@/utils/text";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { Fields } from "./Fields";
import { RichText } from "./RichText";
import { SeoSection } from "./SeoSection";

const { common, notes: text, save } = adminMessages;

type NoteEditorProps = OpenedNote & { others: { value: string; label: string }[] };

export function NoteEditor({ others, ...saved }: NoteEditorProps) {
  const { note, slug, isLive, status, changed, busy, ...editor } = useNoteEditor(saved);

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
          <Button disabled={!changed || Boolean(busy)} loading={busy === "save"} onClick={editor.save}>
            {common.save}
          </Button>
          <Button
            type="primary"
            disabled={(!changed && status === "live") || Boolean(busy)}
            loading={busy === "publish"}
            onClick={editor.publish}>
            {save.publish}
          </Button>
        </>
      }>
      {editor.problem && <Alert type="error" showIcon role="alert" title={editor.problem} className="text-sm" />}
      {editor.ready && (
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
                        value: editor.typedSlug,
                        placeholder: slugOf(note.title),
                        hint: fill(text.slugHint, { address: notePath(slug || "…") }),
                      },
                    ]),
                { name: "summary", label: text.summary, value: note.summary },
                { name: "tags", label: text.catalogAndTopics, value: note.tags, from: "topics", hint: text.topicsHint },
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
              onChange={({ slug, ...values }: Values) =>
                slug === undefined ? editor.change(values) : editor.changeSlug(String(slug))
              }
            />
          </AdminSection>
          <AdminSection title={text.body}>
            <RichText label={text.body} html={note.body} onChange={(body) => editor.change({ body })} />
          </AdminSection>
          <SeoSection
            page={noteSeo({ ...note, slug })}
            onChange={editor.changeSeo}
          />
        </>
      )}
    </AdminScreen>
  );
}
