import type { ReactNode } from "react";
import { levelClass, sideClass } from "@/constants/layout";
import type { Block, Row } from "@/types/layout";
import type { PlainNote } from "@/types/note";
import type { SiteData } from "@/types/site";
import { withoutHidden } from "@/utils/items";
import { columnCount, fillsColumn, gridStyle, hasPageContent, visibleBlocks, visibleRows } from "@/utils/layout";
import { SiteBlock } from "./SiteBlock";

// Lines of text follow each other closely, everything else keeps a distance
function blockClass({ kind, values }: Block) {
  if (fillsColumn({ kind })) return "w-full text-start";
  if (kind === "logo") return "flex max-w-full not-last:mb-2";

  const isLine = kind === "builtWith" || (kind === "text" && !values.title);

  return isLine ? "max-w-full" : "max-w-full not-first:mt-4";
}

// On a narrow screen: two columns stay side by side while they fit, more columns go two by two
function gridClass(row: Row) {
  const count = columnCount(row.widths);

  if (count < 3) {
    const gap = hasPageContent(row) ? "gap-y-10" : "";

    return `flex flex-wrap justify-between gap-x-2 @xl:grid @xl:gap-x-8 ${gap}`;
  }

  const gap = row.widths.includes("auto") ? "gap-x-16" : "gap-x-8";
  const isOdd = count % 2 === 1;
  const firstColumn = isOdd ? "@max-xl:*:first:col-span-full" : "";

  return `grid grid-cols-2 gap-y-6 ${gap} ${firstColumn}`;
}

// The distance to the row above, by the place around the page content
function rowSpace(index: number, contentIndex: number) {
  if (index === contentIndex) return "";
  if (index === contentIndex + 1) return "mt-[clamp(4rem,10vw,6rem)] border-t border-border pt-10";
  if (index > contentIndex) return "rise-in-view mt-14 border-t border-border pt-8";

  return index === 0 ? "pt-10 max-sm:pt-6" : "pt-4";
}

type SiteRowsProps = Pick<SiteData, "rows" | "master"> & { notes: PlainNote[]; children: ReactNode };

// The rows of Layout as the public site shows them, with the page itself as children
export function SiteRows({ rows, master, notes, children }: SiteRowsProps) {
  const shownRows = visibleRows(rows);
  // Always found: the page content cannot be hidden or deleted
  const contentIndex = shownRows.findIndex(hasPageContent);

  const showBlock = (block: Block) => (
    <div key={block.id} className={blockClass(block)}>
      {block.kind === "content" ? children : <SiteBlock block={block} master={master} notes={notes} />}
    </div>
  );

  const showColumn = (blocks: Block[], row: Row, column: number) => {
    const side = row.sides?.[column] ?? "left";
    const width = blocks.some(fillsColumn) ? "w-full" : "";

    return (
      <div key={column} className={`flex max-w-full min-w-0 flex-col ${sideClass[side]} ${width}`}>
        {withoutHidden(blocks).map(showBlock)}
      </div>
    );
  };

  const showRow = (row: Row, index: number) => {
    const hasContact = visibleBlocks([row]).some(({ kind }) => kind === "contact");
    const level = row.level ?? "top";

    return (
      <div
        key={row.id}
        id={hasContact ? "contact" : undefined}
        className={`@container column ${rowSpace(index, contentIndex)}`}>
        <div
          className={`@xl:grid-cols-(--shares) ${gridClass(row)} ${levelClass[level]}`}
          style={gridStyle(row.widths)}>
          {row.columns.map((blocks, column) => showColumn(blocks, row, column))}
        </div>
      </div>
    );
  };

  const drawnRows = shownRows.map(showRow);
  const above = drawnRows.slice(0, contentIndex);
  const below = drawnRows.slice(contentIndex + 1);

  // Sticky at the bottom edge: on a page shorter than the screen, the footer goes down to the end of the body
  return (
    <>
      {above.length > 0 && <header>{above}</header>}
      {drawnRows[contentIndex]}
      {below.length > 0 && <footer className="sticky top-full pb-12">{below}</footer>}
    </>
  );
}
