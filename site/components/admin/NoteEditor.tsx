"use client";
import { Alert, Button } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import { adminPath } from "@/constants/adminPath";
import { useNoteEditor } from "@/hooks/admin";
import type { Field, Values } from "@/types/item";
import type { OpenedNote } from "@/types/note";
import { slugOf } from "@/utils/slug";
import { fillText } from "@/utils/text";
import { notePath } from "@/utils/page";
import { noteSeo } from "@/utils/seo";
import { AdminScreen } from "./AdminScreen";
import { AdminSection } from "./AdminSection";
import { Fields } from "./Fields";
import { RichText } from "./RichText";
import { SeoSection } from "./SeoSection";

const { common, notes: text, save } = adminMessages;

type NoteEditorProps = OpenedNote & { others: { value: string; label: string }[] };

export function NoteEditor({ others, ...saved }: NoteEditorProps) {
  const editor = useNoteEditor(saved);
  const { note, slug, isLive, status, changed, busy } = editor;

  const isBusy = Boolean(busy);
  const nothingToPublish = !changed && status === "live";

  const titleField: Field = { name: "title", label: text.heading, value: note.title, required: true };
  const slugField: Field = {
    name: "slug",
    label: text.slug,
    value: editor.typedSlug,
    placeholder: slugOf(note.title),
    hint: fillText(text.slugHint, { address: notePath(slug || "…") }),
  };
  const otherFields: Field[] = [
    { name: "summary", label: text.summary, value: note.summary },
    { name: "tags", label: text.catalogAndTopics, value: note.tags, from: "topics", hint: text.topicsHint },
    { name: "date", label: text.date, value: note.date, day: true },
    { name: "pinned", label: text.pinned, value: note.pinned ?? false, toggle: true },
    { name: "related", label: text.related, value: note.related, options: others, hint: text.relatedHint },
  ];
  // The address of a note on the site stays as it is: others link to it
  const firstFields = isLive ? [titleField] : [titleField, slugField];
  const fields = firstFields.concat(otherFields);

  const changeDetails = ({ slug: typedSlug, ...values }: Values) => {
    if (typedSlug === undefined) {
      editor.change(values);
    } else {
      editor.changeSlug(String(typedSlug));
    }
  };

  const actions = (
    <>
      <p role="status" className="self-center text-tiny text-muted-foreground">
        {changed ? save.unsaved : text.statuses[status]}
      </p>
      <Button disabled={!changed || isBusy} loading={busy === "save"} onClick={editor.save}>
        {common.save}
      </Button>
      <Button
        type="primary"
        disabled={nothingToPublish || isBusy}
        loading={busy === "publish"}
        onClick={editor.publish}>
        {save.publish}
      </Button>
    </>
  );

  return (
    <AdminScreen
      title={note.title || text.add}
      parent={{ name: text.title, href: `${adminPath}notes/` }}
      siteHref={isLive ? notePath(slug) : undefined}
      actions={actions}>
      {editor.problem && <Alert type="error" showIcon role="alert" title={editor.problem} className="text-sm" />}
      {editor.ready && (
        <>
          <AdminSection title={common.details}>
            <Fields fields={fields} onChange={changeDetails} />
          </AdminSection>
          <AdminSection title={text.body}>
            <RichText label={text.body} html={note.body} onChange={(body) => editor.change({ body })} />
          </AdminSection>
          <SeoSection page={noteSeo({ ...note, slug })} onChange={editor.changeSeo} />
        </>
      )}
    </AdminScreen>
  );
}
