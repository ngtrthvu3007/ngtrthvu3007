"use client";
import dynamic from "next/dynamic";
import { adminMessages } from "@/constants/adminMessages";
import type { Block } from "@/types/layout";
import { PageBlock, type PageContent } from "../PageBlock";
import { useDraft } from "./DraftProvider";
import { PickedLinks, type PickedUpdate } from "./PickedLinks";

const { layout: text } = adminMessages;

// The editor needs the browser
const RichText = dynamic(() => import("./RichText").then((module) => module.RichText), { ssr: false });

// What is not in the draft
export type ServerContent = Pick<PageContent, "releases" | "notes">;
type RowsBlockProps = {
  block: Block;
  content: ServerContent;
  onPick: (update: PickedUpdate) => void;
  onBody: (body: string) => void;
};

// Said in the place of a block that would show nothing
function emptyMessage({ kind, values }: Block) {
  if (kind === "text" && !values.title && !values.text) return text.noText;
  if (kind === "image" && !values.image) return text.noImage;

  return undefined;
}

// The block as the site draws it. Links and long texts are edited in place, and the page itself is a box.
export function RowsBlock({ block, content, onPick, onBody }: RowsBlockProps) {
  const { master, projects, announcements, writing } = useDraft();
  const { id, kind, values, links = [] } = block;

  if (kind === "content") {
    return (
      <div className="rounded-md border border-dashed border-input px-4 py-10 text-center">
        <p className="text-sm font-medium">{text.kinds.content}</p>
        <p className="mt-1 text-tiny text-muted-foreground">{text.contentHint}</p>
      </div>
    );
  }

  if (kind === "article") {
    return <RichText label={text.kinds.article} html={String(values.body ?? "")} onChange={onBody} />;
  }

  if (kind === "links") {
    return <PickedLinks id={id} picked={links} onChange={onPick} inRow={values.direction === "row"} />;
  }

  if (kind === "builtWith") {
    return (
      <>
        <p className="mb-1 text-sm/[1.7] text-muted-foreground">{values.text}</p>
        <PickedLinks id={id} picked={links} onChange={onPick} inRow full />
      </>
    );
  }

  const message = emptyMessage(block);

  if (message) {
    return <p className="text-sm text-muted-foreground">{message}</p>;
  }

  return (
    <>
      {kind === "allNotes" && <p className="text-tiny text-muted-foreground">{text.allNotesHint}</p>}
      {/* The distance to the part above is for the site */}
      <div inert className="[&>section]:mt-0 [&>section]:pt-0">
        <PageBlock block={block} content={{ ...content, master, projects, announcements, writing }} />
      </div>
    </>
  );
}
