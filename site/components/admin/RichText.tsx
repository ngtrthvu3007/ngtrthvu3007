"use client";
import {
  BlockOutlined,
  BoldOutlined,
  CodeOutlined,
  HighlightOutlined,
  ItalicOutlined,
  LinkOutlined,
  MessageOutlined,
  OrderedListOutlined,
  PictureOutlined,
  RedoOutlined,
  TableOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { type Editor, EditorContent, type JSONContent, useEditor, useEditorState } from "@tiptap/react";
import { Alert, Button, Select } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/lib/adminMessages";
import { drawingHtml, pictureSize, sameContent, toEditor, toSite } from "@/lib/noteHtml";
import { uploadImage } from "@/lib/uploadImage";
import "@/app/(site)/writing/prose.css";
import { ActionMenu } from "./ActionMenu";
import { useDraft } from "./DraftProvider";
import { noteExtensions } from "./noteExtensions";
import { useSidePanel } from "./SidePanel";

const { editor: text } = adminMessages;

type Style = keyof typeof text.styles;
const styles = Object.entries(text.styles).map(([value, label]) => ({ value: value as Style, label }));

const styleOf = (editor: Editor): Style | undefined => {
  if (editor.isActive("heading", { level: 2 })) return "h2";
  if (editor.isActive("heading", { level: 3 })) return "h3";
  if (editor.isActive("paragraph", { lead: true })) return "lead";
  return editor.isActive("paragraph") ? "text" : undefined;
};
const setStyle = (editor: Editor, style: Style) => {
  const chain = editor.chain().focus();
  if (style === "h2" || style === "h3") chain.setHeading({ level: style === "h2" ? 2 : 3 }).run();
  else chain.setParagraph().updateAttributes("paragraph", { lead: style === "lead" }).run();
};

// Goes after the part with the cursor, or in its place when that is an empty line. Not inside: a caption or a cell has
// no room for it.
const insertBlock = (editor: Editor, block: JSONContent, at = editor.state.selection.to) => {
  const spot = editor.state.doc.resolve(at);
  const to = spot.depth ? spot.after(1) : at;
  const from = spot.depth === 1 && spot.parent.type.name === "paragraph" && !spot.parent.childCount ? spot.before(1) : to;
  editor.chain().focus().insertContentAt({ from, to }, block).run();
};
const insertPicture = async (editor: Editor, src: string, alt = "", at?: number) =>
  insertBlock(editor, { type: "picture", attrs: { src, alt, ...(await pictureSize(src)) } }, at);

function Tools({ editor }: { editor: Editor }) {
  const { openPanel } = useSidePanel();
  const now = useEditorState({
    editor,
    selector: ({ editor }) => ({
      style: styleOf(editor),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      code: editor.isActive("code"),
      link: editor.isActive("link"),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      codeBlock: editor.isActive("codeBlock"),
      callout: editor.isActive("callout"),
      table: editor.isActive("table"),
      picture: editor.isActive("picture"),
      nothingChosen: editor.state.selection.empty,
      undo: editor.can().undo(),
      redo: editor.can().redo(),
    }),
  });
  // At once, before a menu gives the focus back to its button
  const chain = () => {
    editor.view.focus();
    return editor.chain();
  };

  const tool = (label: string, icon: ReactNode, onClick: () => void, on?: boolean, disabled?: boolean) => (
    <Button
      type="text"
      icon={icon}
      aria-label={label}
      aria-pressed={on}
      title={label}
      disabled={disabled}
      // The text keeps its selection
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={on ? "bg-primary-subtle text-primary" : ""}
    />
  );

  const editLink = () =>
    openPanel({
      id: "note-link",
      title: text.link,
      fields: [
        {
          name: "href",
          label: adminMessages.master.address,
          value: editor.getAttributes("link").href,
          link: true,
          hint: text.linkHint,
        },
      ],
      onSave: ({ href }) => {
        const link = chain().extendMarkRange("link");
        (href ? link.setLink({ href: String(href) }) : link.unsetLink()).run();
      },
    });
  const editPicture = () => {
    const { src, alt } = now.picture ? editor.getAttributes("picture") : {};
    openPanel({
      id: "note-picture",
      title: text.picture,
      note: text.pictureHint,
      fields: [
        { name: "src", label: text.picture, value: src, from: "images", required: true },
        { name: "alt", label: text.pictureAlt, value: alt ?? "", required: true },
      ],
      onSave: async (values) => {
        const next = { src: String(values.src), alt: String(values.alt) };
        if (!now.picture) return insertPicture(editor, next.src, next.alt);
        const size = await pictureSize(next.src);
        chain()
          .updateAttributes("picture", { ...next, ...size })
          .run();
      },
    });
  };
  const addDrawing = () =>
    openPanel({
      id: "note-drawing",
      title: text.drawing,
      fields: [
        { name: "code", label: text.drawingCode, value: "", required: true, svg: true },
        { name: "label", label: text.drawingLabel, required: true },
        { name: "caption", label: text.drawingCaption },
      ],
      onSave: ({ code, label, caption }) => {
        const html = drawingHtml({ code: String(code), label: String(label), caption: String(caption ?? "") });
        insertBlock(editor, { type: "locked", attrs: { html } });
      },
    });
  const addCallout = () =>
    insertBlock(editor, {
      type: "callout",
      content: [{ type: "calloutTitle", content: [{ type: "text", text: text.calloutTitle }] }, { type: "paragraph" }],
    });
  const addTable = () => {
    insertBlock(editor, { type: "paragraph" });
    chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  return (
    <div
      role="toolbar"
      aria-label={text.toolbar}
      className="flex flex-wrap items-center gap-0.5 border-b border-border bg-surface px-2 py-1.5">
      <Select<Style>
        variant="borderless"
        value={now.style}
        options={styles}
        onChange={(style) => setStyle(editor, style)}
        aria-label={text.style}
        className="w-36"
      />
      {tool(text.bold, <BoldOutlined />, () => chain().toggleBold().run(), now.bold)}
      {tool(text.italic, <ItalicOutlined />, () => chain().toggleItalic().run(), now.italic)}
      {tool(text.code, <CodeOutlined />, () => chain().toggleCode().run(), now.code)}
      {tool(text.link, <LinkOutlined />, editLink, now.link, now.nothingChosen && !now.link)}
      {tool(text.bullets, <UnorderedListOutlined />, () => chain().toggleBulletList().run(), now.bullets)}
      {tool(text.numbers, <OrderedListOutlined />, () => chain().toggleOrderedList().run(), now.numbers)}
      {tool(text.codeBlock, <BlockOutlined />, () => chain().toggleCodeBlock().run(), now.codeBlock)}
      {tool(text.callout, <MessageOutlined />, addCallout, now.callout, now.callout)}
      <ActionMenu
        id="note-table"
        icon={<TableOutlined />}
        aria-label={text.table}
        title={text.table}
        className={now.table ? "bg-primary-subtle text-primary" : ""}
        items={[
          { key: "add", label: text.addTable, disabled: now.table, onClick: addTable },
          { type: "divider" },
          { key: "row", label: text.addRow, disabled: !now.table, onClick: () => chain().addRowAfter().run() },
          { key: "column", label: text.addColumn, disabled: !now.table, onClick: () => chain().addColumnAfter().run() },
          { key: "lessRow", label: text.removeRow, disabled: !now.table, onClick: () => chain().deleteRow().run() },
          {
            key: "lessColumn",
            label: text.removeColumn,
            disabled: !now.table,
            onClick: () => chain().deleteColumn().run(),
          },
          {
            key: "remove",
            label: text.removeTable,
            danger: true,
            disabled: !now.table,
            onClick: () => chain().deleteTable().run(),
          },
        ]}
      />
      {tool(text.picture, <PictureOutlined />, editPicture, now.picture)}
      {tool(text.drawing, <HighlightOutlined />, addDrawing)}
      {tool(text.undo, <UndoOutlined />, () => chain().undo().run(), undefined, !now.undo)}
      {tool(text.redo, <RedoOutlined />, () => chain().redo().run(), undefined, !now.redo)}
    </div>
  );
}

type RichTextProps = { label: string; html: string; onReady: () => void; onChange: (html: string) => void };

// The text as the site shows it. It starts with the given HTML and hands back HTML for the site.
export function RichText({ label, html, onReady, onChange }: RichTextProps) {
  const { updateMaster } = useDraft();
  const [locked, setLocked] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState("");

  const addFiles = (editor: Editor, files: FileList | undefined, at?: number) => {
    const file = [...(files ?? [])].find(({ type }) => type.startsWith("image/"));
    if (!file) return false;
    setProblem("");
    setUploading(true);
    uploadImage(file)
      .then(async ({ image, problem = "" }) => {
        setProblem(problem);
        if (!image) return;
        updateMaster("images", (images) => [image, ...images.filter(({ id }) => id !== image.id)]);
        await insertPicture(editor, image.id, "", at);
      })
      .finally(() => setUploading(false));
    return true;
  };

  const editor: Editor | null = useEditor({
    immediatelyRender: false,
    extensions: noteExtensions,
    content: toEditor(html),
    editorProps: {
      attributes: { class: "prose min-h-80 outline-none", role: "textbox", "aria-multiline": "true", "aria-label": label },
      handlePaste: (_view, event) => Boolean(editor && addFiles(editor, event.clipboardData?.files)),
      handleDrop: (view, event) =>
        Boolean(
          editor &&
            addFiles(
              editor,
              event.dataTransfer?.files,
              view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos,
            ),
        ),
    },
    // A text that would come out with something missing is only shown
    onCreate: ({ editor }) => {
      onReady();
      if (!html || sameContent(html, toSite(editor.getHTML()))) return;
      editor.setEditable(false);
      setLocked(true);
    },
    onUpdate: ({ editor }) => onChange(toSite(editor.getHTML())),
  });

  return (
    <>
      {(locked || problem) && (
        <Alert type="warning" showIcon role="alert" title={problem || text.locked} className="mb-4 text-sm" />
      )}
      <div className="overflow-hidden rounded-md border border-input focus-within:border-primary">
        {editor && !locked && <Tools editor={editor} />}
        <div className="max-h-[75dvh] min-h-96 overflow-y-auto px-6 pb-10 max-sm:px-4">
          <EditorContent editor={editor} className="mx-auto max-w-160" />
        </div>
      </div>
      <p role="status" className="mt-2 text-tiny text-muted-foreground">
        {uploading && text.uploading}
      </p>
    </>
  );
}
