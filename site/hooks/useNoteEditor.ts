import { Form } from "antd";
import type { TextAreaRef } from "antd/es/input/TextArea";
import { useRef, useState } from "react";
import { deleteNote, saveNote } from "@/lib/adminActions";
import type { NoteFields } from "@/lib/adminInput";
import type { Picture } from "@/lib/media";
import type { Note } from "@/lib/notes";
import { toSlug } from "@/lib/slug";
import { useSave } from "./useSave";
import { useUnsaved } from "./useUnsaved";

export type NoteFormFields = Omit<NoteFields, "status"> & { slug: string };

export const notesPath = "/admin/notes/";

export function useNoteEditor(note?: Note) {
  const [form] = Form.useForm<NoteFormFields>();
  const { save, saving } = useSave();
  const unsaved = useUnsaved();
  const bodyRef = useRef<TextAreaRef>(null);
  const slugTouched = useRef(false);
  const [saved, setSaved] = useState({
    version: note?.version ?? null,
    status: note?.status ?? "draft",
    date: note?.date ?? "",
    updated: note?.updated ?? "",
  });

  const change = (changed: Partial<NoteFormFields>) => {
    unsaved.current = true;
    if (changed.slug !== undefined) slugTouched.current = true;
    if (changed.title !== undefined && !note && !slugTouched.current) form.setFieldValue("slug", toSlug(changed.title));
  };

  const saveAs = async (status: NoteFields["status"]) => {
    const rules = status === "published" ? undefined : (["title", "slug"] as const);
    const valid = await (rules ? form.validateFields([...rules]) : form.validateFields()).catch(() => null);
    if (!valid) return;

    const { slug: typed, ...fields } = form.getFieldsValue(true) as NoteFormFields;
    const slug = note?.slug ?? typed;
    unsaved.current = false;
    const result = await save(() => saveNote(slug, { ...fields, status }, saved.version, !note));
    if (!result.ok) {
      unsaved.current = true;
      return;
    }
    if (note) setSaved({ ...result.value, status });
    else location.replace(`${notesPath}${slug}/`);
  };

  const remove = async () => {
    if (!note) return;
    const result = await save(() => deleteNote(note.slug));
    if (!result.ok) return;
    unsaved.current = false;
    location.replace(notesPath);
  };

  const insertPicture = ({ src, width, height }: Picture) => {
    const body = form.getFieldValue("body") ?? "";
    const at = bodyRef.current?.resizableTextArea?.textArea.selectionStart ?? body.length;
    const picture = `\n\n<img src="${src}" width="${width}" height="${height}" alt="" loading="lazy">\n\n`;
    form.setFieldValue("body", body.slice(0, at) + picture + body.slice(at));
    unsaved.current = true;
  };

  return { form, saved, saving, bodyRef, change, saveAs, remove, insertPicture };
}
