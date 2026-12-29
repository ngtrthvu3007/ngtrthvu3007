import { levelClass, sideClass } from "@/constants/layout";
import type { Block, Row } from "@/types/layout";
import type { Page } from "@/types/site";
import { withoutHidden } from "@/utils/items";
import { fillsColumn, gridStyle, visibleBlocks, visibleRows } from "@/utils/layout";
import { isHeading } from "@/utils/page";
import { PageBlock, type PageContent } from "./PageBlock";

type PageRowsProps = { page: Page; content: PageContent };

// The rows of one page, inside the "Page content" of Layout. The admin preview draws the same ones.
export function PageRows({ page, content }: PageRowsProps) {
  const hasHeading = visibleBlocks(page.rows).some(isHeading);

  const showBlock = (block: Block) => (
    <div key={block.id} className={fillsColumn(block) ? "w-full" : "mt-6 max-w-full"}>
      <PageBlock block={block} content={content} />
    </div>
  );

  const showColumn = (blocks: Block[], row: Row, column: number) => {
    const side = row.sides?.[column] ?? "left";

    return (
      <div key={column} className={`flex min-w-0 flex-col ${sideClass[side]}`}>
        {withoutHidden(blocks).map(showBlock)}
      </div>
    );
  };

  const showRow = (row: Row) => {
    const level = row.level ?? "top";

    return (
      <div
        key={row.id}
        className={`grid grid-cols-1 gap-x-8 @xl:grid-cols-(--shares) ${levelClass[level]}`}
        style={gridStyle(row.widths)}>
        {row.columns.map((blocks, column) => showColumn(blocks, row, column))}
      </div>
    );
  };

  return (
    <>
      {!hasHeading && <h1 className="sr-only">{page.name}</h1>}
      {visibleRows(page.rows).map(showRow)}
    </>
  );
}
