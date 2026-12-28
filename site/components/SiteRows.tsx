import type { CSSProperties, ReactNode } from "react";
import { levelClass, sideClass } from "@/constants/layout";
import type { Block, Row } from "@/types/layout";
import type { PlainNote } from "@/types/note";
import type { SiteData } from "@/types/site";
import { shown } from "@/utils/items";
import { blocksOf, columnCount, fillsColumn, gridColumns, holdsContent } from "@/utils/layout";
import { SiteBlock } from "./SiteBlock";

type SiteRowsProps = Pick<SiteData, "rows" | "master"> & { notes: PlainNote[]; children: ReactNode };

// Lines of text follow each other closely, everything else keeps a distance
const spaceOf = ({ kind, values }: Block) => {
  if (fillsColumn({ kind })) return "w-full text-start";
  if (kind === "logo") return "flex max-w-full not-last:mb-2";
  const closely = (kind === "text" && !values.title) || kind === "builtWith";
  return closely ? "max-w-full" : "max-w-full not-first:mt-4";
};

// On a narrow screen: two columns stay side by side while they fit, more columns go two by two
const gridOf = (row: Row) => {
  const count = columnCount(row.widths);
  if (count < 3)
    return `flex flex-wrap justify-between gap-x-2 @xl:grid @xl:gap-x-8 ${holdsContent(row) ? "gap-y-10" : ""}`;
  return `grid grid-cols-2 gap-y-6 ${row.widths.includes("auto") ? "gap-x-16" : "gap-x-8"} ${
    count % 2 ? "@max-xl:*:first:col-span-full" : ""
  }`;
};

// The rows of Layout as the public site shows them, with the page itself as children
export function SiteRows({ rows, master, notes, children }: SiteRowsProps) {
  const shownRows = shown(rows).filter((row) => shown(blocksOf([row])).length > 0);
  const contentAt = shownRows.findIndex(holdsContent);

  const outside = (index: number) => {
    if (index < contentAt) return index ? "pt-4" : "pt-10 max-sm:pt-6";
    if (index === contentAt) return "";
    return index === contentAt + 1
      ? "mt-[clamp(4rem,10vw,6rem)] border-t border-border pt-10"
      : "rise-in-view mt-14 border-t border-border pt-8";
  };
  const draw = (row: Row, index: number) => (
    <div
      key={row.id}
      id={shown(blocksOf([row])).some(({ kind }) => kind === "contact") ? "contact" : undefined}
      className={`@container column ${outside(index)}`}>
      <div
        className={`@xl:grid-cols-(--shares) ${gridOf(row)} ${levelClass[row.level ?? "top"]}`}
        style={{ "--shares": gridColumns(row.widths) } as CSSProperties}>
        {row.columns.map((blocks, column) => (
          <div
            key={column}
            className={`flex max-w-full min-w-0 flex-col ${sideClass[row.sides?.[column] ?? "left"]} ${
              blocks.some(fillsColumn) ? "w-full" : ""
            }`}>
            {shown(blocks).map((block) => (
              <div key={block.id} className={spaceOf(block)}>
                {block.kind === "content" ? children : <SiteBlock block={block} master={master} notes={notes} />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
  const drawn = shownRows.map(draw);

  return (
    <>
      {contentAt > 0 && <header>{drawn.slice(0, contentAt)}</header>}
      {drawn[contentAt]}
      {drawn.length > contentAt + 1 && <footer className="pb-12">{drawn.slice(contentAt + 1)}</footer>}
    </>
  );
}
