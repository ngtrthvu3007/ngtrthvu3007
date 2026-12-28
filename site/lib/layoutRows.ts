import type { Item, Value } from "@/hooks/useItemList";

export type Kind = "content" | "logo" | "links" | "text" | "contact" | "image" | "notes" | "builtWith";
export type PickedLink = Pick<Item, "id" | "hidden">;
export type Block = {
  id: string;
  kind: Kind;
  values: Record<string, Value>;
  links?: PickedLink[];
  hidden?: boolean;
};
export type Side = "left" | "center" | "right";
export type Level = "top" | "center" | "bottom" | "baseline";
// The widths are shares, like "2:1:1", or auto: as wide as what is in it. One column, and one side, for each.
export type Row = {
  id: string;
  name: string;
  widths: string;
  sides?: Side[];
  level?: Level;
  hidden?: boolean;
  columns: Block[][];
};

// A list of links that wraps has to follow its column too
export const sideClass: Record<Side, string> = {
  left: "items-start",
  center: "items-start @xl:items-center @xl:text-center @xl:[&>*>*>ul]:justify-center",
  right: "items-start @xl:items-end @xl:text-end @xl:[&>*>*>ul]:justify-end",
};
export const levelClass: Record<Level, string> = {
  top: "items-start",
  center: "items-center",
  bottom: "items-end",
  baseline: "items-baseline",
};
export const shares = (widths: string) =>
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
export const resizeRow = (row: Row, widths: string): Row => {
  const last = widths.split(":").length - 1;
  const columns = Array.from({ length: last + 1 }, (_, at) =>
    at < last ? (row.columns[at] ?? []) : row.columns.slice(last).flat(),
  );
  return { ...row, widths, columns };
};
