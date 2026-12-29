"use client";
import {
  AppstoreOutlined,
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
  VideoCameraOutlined,
} from "@ant-design/icons";
import { type Editor, EditorContent, type JSONContent, useEditor, useEditorState } from "@tiptap/react";
import { Alert, Button, Select } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { useImageUpload } from "@/hooks/admin";
import { drawingHtml, hasSameContent, toEditorHtml, toSiteHtml } from "@/utils/noteHtml";
import { toOptions } from "@/utils/object";
import { pictureSize } from "@/utils/picture";
import "../prose.css";
import { ActionMenu } from "./ActionMenu";
import { noteExtensions } from "./noteExtensions";
import { useSidePanel } from "./SidePanel";

const { editor: text } = adminMessages;

type Style = keyof typeof text.styles;
const styles = toOptions(text.styles);

function currentStyle(editor: Editor): Style | undefined {
  if (editor.isActive("heading", { level: 2 })) return "h2";
  if (editor.isActive("heading", { level: 3 })) return "h3";
  if (editor.isActive("paragraph", { lead: true })) return "lead";
  if (editor.isActive("paragraph")) return "text";

  return undefined;
}

function setStyle(editor: Editor, style: Style) {
  const chain = editor.chain().focus();

  switch (style) {
    case "h2":
      return chain.setHeading({ level: 2 }).run();
    case "h3":
      return chain.setHeading({ level: 3 }).run();
    default:
      return chain
        .setParagraph()
        .updateAttributes("paragraph", { lead: style === "lead" })
        .run();
  }
}

const emptyColumn: JSONContent = { type: "column", content: [{ type: "paragraph" }] };

// How deep the column around this place is, or 0 outside of one: the page itself is at 0
function columnDepth(editor: Editor, at: number) {
  const spot = editor.state.doc.resolve(at);

  for (let depth = spot.depth; depth > 0; depth--) {
    if (spot.node(depth).type.name === "column") return depth;
  }

  return 0;
}

// Goes after the part with the cursor, or in its place when that is an empty line. Not inside: a caption or a cell has
// no room for it. A column does, so there it stays in the column.
function insertBlock(editor: Editor, block: JSONContent, at = editor.state.selection.to) {
  const spot = editor.state.doc.resolve(at);
  const depth = columnDepth(editor, at) + 1;
  const isEmptyLine = spot.parent.type.name === "paragraph" && spot.parent.childCount === 0;

  const to = spot.depth >= depth ? spot.after(depth) : at;
  const from = isEmptyLine && spot.depth === depth ? spot.before(depth) : to;

  editor.chain().focus().insertContentAt({ from, to }, block).run();
}

async function insertPicture(editor: Editor, src: string, alt = "", at?: number) {
  const size = await pictureSize(src);

  insertBlock(editor, { type: "picture", attrs: { src, alt, ...size } }, at);
}

function Tools({ editor }: { editor: Editor }) {
  const { openPanel } = useSidePanel();
  const now = useEditorState({
    editor,
    selector: ({ editor }) => ({
      style: currentStyle(editor),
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
      video: editor.isActive("video"),
      columns: editor.isActive("columns"),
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

  const editLink = () => {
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

        if (href) {
          link.setLink({ href: String(href) }).run();
        } else {
          link.unsetLink().run();
        }
      },
    });
  };

  const editPicture = () => {
    const { src, alt }: { src?: string; alt?: string } = now.picture ? editor.getAttributes("picture") : {};

    openPanel({
      id: "note-picture",
      title: text.picture,
      note: text.pictureHint,
      fields: [
        { name: "src", label: text.picture, value: src, from: "images", required: true },
        { name: "alt", label: text.pictureAlt, value: alt ?? "", required: true },
      ],
      onSave: async (values) => {
        const newSrc = String(values.src);
        const newAlt = String(values.alt);

        if (!now.picture) return insertPicture(editor, newSrc, newAlt);

        const size = await pictureSize(newSrc);

        chain()
          .updateAttributes("picture", { src: newSrc, alt: newAlt, ...size })
          .run();
      },
    });
  };

  const editVideo = () => {
    const video: Record<string, string | undefined> = now.video ? editor.getAttributes("video") : {};
    const { src, poster, "aria-label": label } = video;

    openPanel({
      id: "note-video",
      title: text.video,
      fields: [
        { name: "src", label: text.videoAddress, value: src, required: true, link: true, hint: text.videoHint },
        { name: "poster", label: text.poster, value: poster ?? undefined, from: "images", required: true },
        { name: "label", label: text.videoLabel, value: label ?? "", required: true },
      ],
      onSave: async (values) => {
        const newPoster = String(values.poster);
        const size = await pictureSize(newPoster);
        const attrs = {
          src: String(values.src).trim(),
          poster: newPoster,
          "aria-label": String(values.label),
          ...size,
        };

        if (now.video) {
          chain().updateAttributes("video", attrs).run();
        } else {
          insertBlock(editor, { type: "video", attrs });
        }
      },
    });
  };

  const addColumn = () => {
    const { to } = editor.state.selection;
    const depth = columnDepth(editor, to);
    if (depth === 0) return;

    const afterColumn = editor.state.doc.resolve(to).after(depth);

    chain().insertContentAt(afterColumn, emptyColumn).run();
  };

  const addDrawing = () => {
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
  };

  const addCallout = () => {
    const title: JSONContent = { type: "calloutTitle", content: [{ type: "text", text: text.calloutTitle }] };

    insertBlock(editor, { type: "callout", content: [title, { type: "paragraph" }] });
  };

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
      <ActionMenu
        id="note-columns"
        icon={<AppstoreOutlined />}
        aria-label={text.columns}
        title={text.columns}
        className={now.columns ? "bg-primary-subtle text-primary" : ""}
        items={[
          {
            key: "add",
            label: text.addColumns,
            disabled: now.columns,
            onClick: () => insertBlock(editor, { type: "columns", content: [emptyColumn, emptyColumn] }),
          },
          { type: "divider" },
          { key: "box", label: text.addBox, disabled: !now.columns, onClick: addColumn },
          {
            key: "lessBox",
            label: text.removeBox,
            disabled: !now.columns,
            onClick: () => chain().deleteNode("column").run(),
          },
          {
            key: "remove",
            label: text.removeColumns,
            danger: true,
            disabled: !now.columns,
            onClick: () => chain().deleteNode("columns").run(),
          },
        ]}
      />
      {tool(text.picture, <PictureOutlined />, editPicture, now.picture)}
      {tool(text.video, <VideoCameraOutlined />, editVideo, now.video)}
      {tool(text.drawing, <HighlightOutlined />, addDrawing)}
      {tool(text.undo, <UndoOutlined />, () => chain().undo().run(), undefined, !now.undo)}
      {tool(text.redo, <RedoOutlined />, () => chain().redo().run(), undefined, !now.redo)}
    </div>
  );
}

type RichTextProps = { label: string; html: string; onChange: (html: string) => void };

// The text as the site shows it. It starts with the given HTML and hands back HTML for the site.
export function RichText({ label, html, onChange }: RichTextProps) {
  const { uploading, upload } = useImageUpload();
  const [locked, setLocked] = useState(false);
  const [problem, setProblem] = useState("");

  const addFiles = (editor: Editor, files: FileList | undefined, at?: number) => {
    const file = Array.from(files ?? []).find(({ type }) => type.startsWith("image/"));
    if (!file) return false;

    setProblem("");
    upload(file).then(({ image, problem = "" }) => {
      setProblem(problem);
      if (image) insertPicture(editor, image.id, "", at);
    });

    return true;
  };

  const editor: Editor | null = useEditor({
    immediatelyRender: false,
    extensions: noteExtensions,
    content: toEditorHtml(html),
    editorProps: {
      attributes: {
        class: "prose min-h-80 outline-none",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
      handlePaste: (_view, event) => {
        if (!editor) return false;

        return addFiles(editor, event.clipboardData?.files);
      },
      handleDrop: (view, event) => {
        if (!editor) return false;

        const dropped = view.posAtCoords({ left: event.clientX, top: event.clientY });

        return addFiles(editor, event.dataTransfer?.files, dropped?.pos);
      },
    },
    // A text that would come out with something missing is only shown
    onCreate: ({ editor }) => {
      // The browser looks for the section of the address before it is there, and the text pushes it down
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

      const isComplete = !html || hasSameContent(html, toSiteHtml(editor.getHTML()));
      if (isComplete) return;

      editor.setEditable(false);
      setLocked(true);
    },
    onUpdate: ({ editor }) => onChange(toSiteHtml(editor.getHTML())),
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
        {uploading > 0 && text.uploading}
      </p>
    </>
  );
}
