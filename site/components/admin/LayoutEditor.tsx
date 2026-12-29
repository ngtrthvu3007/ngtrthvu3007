"use client";
import type { Kind } from "@/types/layout";
import { homeId } from "@/utils/page";
import { useDraft } from "./DraftProvider";
import { LayoutPreview } from "./LayoutPreview";
import type { ServerContent } from "./RowsBlock";
import { RowsEditor } from "./RowsEditor";

// Page content is always there, so it cannot be added
const kinds: Kind[] = ["logo", "links", "text", "contact", "image", "notes", "builtWith"];

export function LayoutEditor({ content }: { content: ServerContent }) {
  const { rows, changePart, pages } = useDraft();
  const home = pages.find(({ id }) => id === homeId);

  return (
    <RowsEditor
      rows={rows}
      setRows={(update) => changePart("rows", update)}
      kinds={kinds}
      content={content}
      preview={(shown, phone) => <LayoutPreview rows={shown} page={home} content={content} phone={phone} />}
    />
  );
}
