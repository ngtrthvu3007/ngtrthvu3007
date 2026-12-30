"use client";
import { adminMessages } from "@/constants/adminMessages";
import type { Kind } from "@/types/layout";
import { homeId } from "@/utils/page";
import { AdminScreen } from "./AdminScreen";
import { useDraft } from "./DraftProvider";
import { LayoutPreview } from "./LayoutPreview";
import { useServerContent } from "./NotesProvider";
import { RowsEditor } from "./RowsEditor";

const { layout: text } = adminMessages;

// Page content is always there, so it cannot be added
const kinds: Kind[] = ["logo", "links", "text", "contact", "image", "notes", "builtWith"];

export function LayoutEditor() {
  const content = useServerContent();
  const { rows, changePart, pages } = useDraft();
  const home = pages.find(({ id }) => id === homeId);

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <RowsEditor
        rows={rows}
        setRows={(update) => changePart("rows", update)}
        kinds={kinds}
        content={content}
        preview={(shown, phone) => <LayoutPreview rows={shown} page={home} content={content} phone={phone} />}
      />
    </AdminScreen>
  );
}
