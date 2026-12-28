"use client";
import { adminMessages } from "@/constants/adminMessages";
import type { Block } from "@/types/layout";
import type { PlainNote } from "@/types/note";
import { SiteBlock } from "../SiteBlock";
import { useDraft } from "./DraftProvider";
import { PickedLinks, type PickedUpdate } from "./PickedLinks";

const { layout: text } = adminMessages;

type LayoutBlockProps = { block: Block; notes: PlainNote[]; onPick: (update: PickedUpdate) => void };

const nothingIn = ({ kind, values }: Block) => {
  if (kind === "text" && !values.title && !values.text) return text.noText;
  return kind === "image" && !values.image && text.noImage;
};

// The block as the site draws it. Only links are edited in place, and the page itself is a box.
export function LayoutBlock({ block, notes, onPick }: LayoutBlockProps) {
  const { master } = useDraft();
  const { id, kind, values, links = [] } = block;

  if (kind === "content")
    return (
      <div className="rounded-md border border-dashed border-input px-4 py-10 text-center">
        <p className="text-sm font-medium">{text.kinds.content}</p>
        <p className="mt-1 text-tiny text-muted-foreground">{text.contentHint}</p>
      </div>
    );
  if (kind === "links")
    return <PickedLinks id={id} picked={links} onChange={onPick} inRow={values.direction === "row"} />;

  if (kind === "builtWith")
    return (
      <>
        <p className="mb-1 text-sm/[1.7] text-muted-foreground">{values.text}</p>
        <PickedLinks id={id} picked={links} onChange={onPick} inRow full />
      </>
    );

  const nothing = nothingIn(block);
  return nothing ? (
    <p className="text-sm text-muted-foreground">{nothing}</p>
  ) : (
    <div inert>
      <SiteBlock block={block} master={master} notes={notes} />
    </div>
  );
}
