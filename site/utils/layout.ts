import type { Block, Row, Widths } from "@/types/layout";

export const columnCount = (widths: string) => widths.split(":").length;

export const gridColumns = (widths: string) =>
  widths
    .split(":")
    .map((share) => (share === "auto" ? share : `minmax(0,${share}fr)`))
    .join(" ");

export const blocksOf = (rows: Row[]) => rows.flatMap(({ columns }) => columns.flat());

export const holdsContent = (row: Row) => blocksOf([row]).some(({ kind }) => kind === "content");

export const fillsColumn = ({ kind }: Pick<Block, "kind">) => kind === "content" || kind === "contact";

// A change that gives back nothing deletes the block
export const changeBlock = (rows: Row[], id: string, change: (block: Block) => Block | undefined): Row[] =>
  rows.map((row) => ({
    ...row,
    columns: row.columns.map((blocks) =>
      blocks.flatMap((block) => (block.id === id ? (change(block) ?? []) : [block])),
    ),
  }));

export const placeBlock = (rows: Row[], block: Block, rowId: string, column: number, index = Infinity): Row[] =>
  changeBlock(rows, block.id, () => undefined).map((row) =>
    row.id === rowId
      ? {
          ...row,
          columns: row.columns.map((blocks, at) => (at === column ? blocks.toSpliced(index, 0, block) : blocks)),
        }
      : row,
  );

// With fewer columns, the blocks of the lost ones go into the last column that stays
export const resizeRow = (row: Row, widths: Widths): Row => {
  const last = columnCount(widths) - 1;
  const columns = Array.from({ length: last + 1 }, (_, at) =>
    at < last ? (row.columns[at] ?? []) : row.columns.slice(last).flat(),
  );
  return { ...row, widths, columns };
};
