import type { CSSProperties } from "react";
import type { Block, Kind, Row, Widths } from "@/types/layout";
import { withoutHidden } from "./items";

export function columnCount(widths: string) {
  return widths.split(":").length;
}

// For the class grid-cols-(--shares)
export function gridStyle(widths: string) {
  const shares = widths.split(":").map((share) => (share === "auto" ? share : `minmax(0,${share}fr)`));

  return { "--shares": shares.join(" ") } as CSSProperties;
}

export function blocksOf(rows: Row[]) {
  return rows.flatMap(({ columns }) => columns.flat());
}

export function visibleBlocks(rows: Row[]) {
  return withoutHidden(blocksOf(withoutHidden(rows)));
}

export function visibleRows(rows: Row[]) {
  return withoutHidden(rows).filter((row) => visibleBlocks([row]).length > 0);
}

export function hasPageContent(row: Row) {
  return blocksOf([row]).some(({ kind }) => kind === "content");
}

// These are as wide as what is in them, and leave the distance to the row
const smallKinds: Kind[] = ["logo", "links", "text", "image", "notes", "builtWith"];

export function fillsColumn({ kind }: Pick<Block, "kind">) {
  return !smallKinds.includes(kind);
}

// A change that gives back nothing deletes the block
type BlockChange = (block: Block) => Block | undefined;

function changeInColumn(blocks: Block[], id: string, change: BlockChange) {
  return blocks
    .map((block) => (block.id === id ? change(block) : block))
    .filter((block) => block !== undefined);
}

function changeInRow(row: Row, id: string, change: BlockChange): Row {
  const columns = row.columns.map((blocks) => changeInColumn(blocks, id, change));

  return { ...row, columns };
}

export function changeBlock(rows: Row[], id: string, change: BlockChange) {
  return rows.map((row) => changeInRow(row, id, change));
}

function addToRow(row: Row, block: Block, column: number, index: number): Row {
  const columns = row.columns.map((blocks, at) => (at === column ? blocks.toSpliced(index, 0, block) : blocks));

  return { ...row, columns };
}

export function placeBlock(rows: Row[], block: Block, rowId: string, column: number, index = Infinity) {
  const others = changeBlock(rows, block.id, () => undefined);

  return others.map((row) => (row.id === rowId ? addToRow(row, block, column, index) : row));
}

// With fewer columns, the blocks of the lost ones go into the last column that stays
export function resizeRow(row: Row, widths: Widths): Row {
  const count = columnCount(widths);
  const last = count - 1;

  const columns = Array.from({ length: count }, (_, at) => row.columns[at] ?? []);
  columns[last] = row.columns.slice(last).flat();

  return { ...row, widths, columns };
}
