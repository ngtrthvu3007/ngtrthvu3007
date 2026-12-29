"use client";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  DeleteOutlined,
  EditOutlined,
  InsertRowAboveOutlined,
  InsertRowBelowOutlined,
  MoreOutlined,
  PlusOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import { Button, Segmented } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { levelClass, sideClass } from "@/constants/layout";
import type { Block, Kind, Row } from "@/types/layout";
import { moveItem } from "@/utils/items";
import { blocksOf, changeBlock, fillsColumn, gridStyle, hasPageContent, placeBlock } from "@/utils/layout";
import { toOptions } from "@/utils/object";
import { isHeading } from "@/utils/page";
import { fillText } from "@/utils/text";
import { ActionMenu, arrowItem, giveFocusBack, hideItem } from "./ActionMenu";
import { HiddenIcon } from "./HiddenIcon";
import { blockFields, fillRow, newBlock, rowFields } from "./layoutFields";
import type { PickedUpdate } from "./PickedLinks";
import { RowsBlock, type ServerContent } from "./RowsBlock";
import { useSidePanel } from "./SidePanel";

const { layout: text, list, menu } = adminMessages;

type View = keyof typeof text.views;
const views = toOptions(text.views);

const addRowId = "add-row";
const divider = { type: "divider" as const };

// These have an address on their page, like #contact
const onlyOnce: Kind[] = ["contact", "projects", "announcements", "writing", "allNotes"];

function isUsed(kind: Kind, usedKinds: Kind[]) {
  // A page has one title, and an intro is a title too
  if (isHeading({ kind })) {
    return usedKinds.some((used) => isHeading({ kind: used }));
  }

  return onlyOnce.includes(kind) && usedKinds.includes(kind);
}

function confirmRemove(name: string) {
  return window.confirm(fillText(list.removeAsk, { name }));
}

function optionsLabel(name: string, hidden?: boolean) {
  return fillText(hidden ? menu.hiddenOptions : menu.options, { name });
}

function addBlockId(row: Row, column: number) {
  return `${row.id}-${column}-add`;
}

type RowsEditorProps = {
  rows: Row[];
  setRows: (update: (rows: Row[]) => Row[]) => void;
  // What can be added
  kinds: Kind[];
  content: ServerContent;
  preview: (rows: Row[], phone: boolean) => ReactNode;
};

// Rows of columns of blocks: the parts around every page, or one page
export function RowsEditor({ rows, setRows, kinds, content, preview }: RowsEditorProps) {
  const [view, setView] = useState<View>("edit");
  const { openId, draft, openPanel, closePanel } = useSidePanel();
  const usedKinds = blocksOf(rows).map(({ kind }) => kind);

  const editRow = (id: string, change: (row: Row) => Row) => {
    setRows((old) => old.map((row) => (row.id === id ? change(row) : row)));
  };

  const editBlock = (id: string, change: (block: Block) => Block) => {
    setRows((old) => changeBlock(old, id, change));
  };

  // What the open panel says so far. Only for the eye: the menus work on the saved rows.
  const withRowDraft = (row: Row) => (draft && row.id === openId ? fillRow(row, draft) : row);
  const withBlockDraft = (block: Block) => (draft && block.id === openId ? { ...block, values: draft } : block);

  const openRow = (row: Row) => {
    openPanel({
      id: row.id,
      opener: row.id,
      title: fillText(list.edit, { name: row.name }),
      fields: rowFields(row),
      live: true,
      onSave: (values) => editRow(row.id, (current) => fillRow(current, values)),
    });
  };

  const addRow = (index: number, opener: string) => {
    const row: Row = { id: crypto.randomUUID(), name: "", widths: "1", columns: [[]] };

    openPanel({
      id: row.id,
      opener,
      title: text.addRow,
      fields: rowFields(row),
      onSave: (values) => setRows((old) => old.toSpliced(index, 0, fillRow(row, values))),
    });
  };

  const removeRow = (row: Row, index: number) => {
    if (!confirmRemove(row.name)) return;

    const isOpen = row.id === openId || blocksOf([row]).some(({ id }) => id === openId);
    if (isOpen) closePanel();

    setRows((old) => old.filter(({ id }) => id !== row.id));

    const neighbour = rows[index + 1] ?? rows[index - 1];
    if (neighbour) giveFocusBack(neighbour.id);
  };

  const openBlock = (block: Block) => {
    openPanel({
      id: block.id,
      opener: block.id,
      title: fillText(list.edit, { name: text.kinds[block.kind] }),
      fields: blockFields(block),
      live: true,
      onSave: (values) => editBlock(block.id, (current) => ({ ...current, values })),
    });
  };

  const addBlock = (kind: Kind, row: Row, column: number) => {
    const block = newBlock(kind);
    const canBeSet = blockFields(block).length > 0;

    setRows((old) => placeBlock(old, block, row.id, column));
    if (canBeSet) openBlock(block);
  };

  const removeBlock = (block: Block, row: Row, column: number) => {
    if (!confirmRemove(text.kinds[block.kind])) return;
    if (block.id === openId) closePanel();

    setRows((old) => changeBlock(old, block.id, () => undefined));
    giveFocusBack(addBlockId(row, column));
  };

  const setBody = (block: Block, body: string) => {
    editBlock(block.id, (current) => ({ ...current, values: { ...current.values, body } }));
  };

  const setLinks = (block: Block, update: PickedUpdate) => {
    editBlock(block.id, (current) => ({ ...current, links: update(current.links ?? []) }));
  };

  const rowMenu = (row: Row, index: number) => {
    const fixed = hasPageContent(row);
    const toggle = () => editRow(row.id, (current) => ({ ...current, hidden: !current.hidden }));
    const moveTo = (target: number) => setRows((old) => moveItem(old, index, target));

    return [
      { key: "edit", icon: <EditOutlined />, label: text.editRow, onClick: () => openRow(row) },
      hideItem(row.hidden, toggle, fixed),
      arrowItem("up", index === 0, () => moveTo(index - 1)),
      arrowItem("down", index === rows.length - 1, () => moveTo(index + 1)),
      divider,
      {
        key: "above",
        icon: <InsertRowAboveOutlined />,
        label: text.addAbove,
        onClick: () => addRow(index, row.id),
      },
      {
        key: "below",
        icon: <InsertRowBelowOutlined />,
        label: text.addBelow,
        onClick: () => addRow(index + 1, row.id),
      },
      divider,
      {
        key: "remove",
        icon: <DeleteOutlined />,
        label: menu.remove,
        danger: true,
        disabled: fixed,
        onClick: () => removeRow(row, index),
      },
    ];
  };

  const blockMenu = (block: Block, row: Row, column: number, index: number) => {
    const fixed = block.kind === "content";
    const toggle = () => editBlock(block.id, (current) => ({ ...current, hidden: !current.hidden }));
    const moveTo = (rowId: string, toColumn: number, toIndex?: number) => {
      setRows((old) => placeBlock(old, block, rowId, toColumn, toIndex));
    };

    const otherRows = rows.filter(({ id }) => id !== row.id);
    const rowItems = otherRows.map(({ id, name, hidden }) => ({
      key: id,
      label: name,
      // The inside of a hidden row is disabled, so nothing moves into it
      disabled: hidden,
      onClick: () => moveTo(id, 0),
    }));

    return [
      {
        key: "edit",
        icon: <EditOutlined />,
        label: menu.edit,
        disabled: blockFields(block).length === 0,
        onClick: () => openBlock(block),
      },
      hideItem(block.hidden, toggle, fixed),
      arrowItem("up", index === 0, () => moveTo(row.id, column, index - 1)),
      arrowItem("down", !row.columns[column]?.[index + 1], () => moveTo(row.id, column, index + 1)),
      {
        key: "left",
        icon: <ArrowLeftOutlined />,
        label: text.columnLeft,
        disabled: column === 0,
        onClick: () => moveTo(row.id, column - 1),
      },
      {
        key: "right",
        icon: <ArrowRightOutlined />,
        label: text.columnRight,
        disabled: column === row.columns.length - 1,
        onClick: () => moveTo(row.id, column + 1),
      },
      {
        key: "row",
        icon: <SwapOutlined rotate={90} />,
        label: text.toRow,
        disabled: otherRows.length === 0,
        children: rowItems,
      },
      divider,
      {
        key: "remove",
        icon: <DeleteOutlined />,
        label: menu.remove,
        danger: true,
        disabled: fixed,
        onClick: () => removeBlock(block, row, column),
      },
    ];
  };

  const showBlock = (block: Block, row: Row, column: number, index: number) => {
    const name = text.kinds[block.kind];
    const isOpen = block.id === openId;
    // A hidden row is pale already
    const isPale = block.hidden && !row.hidden;

    return (
      <div key={block.id} className={fillsColumn(block) ? "w-full text-start" : "max-w-full"}>
        {/* Contained, so that a row lines up by the text of the block and not by this button */}
        <div className="contain-layout">
          <ActionMenu
            id={block.id}
            size="small"
            aria-label={optionsLabel(name, block.hidden)}
            className={`-ms-2 mb-1 px-2 text-tiny text-muted-foreground ${isOpen ? "bg-surface" : ""}`}
            items={blockMenu(block, row, column, index)}>
            {block.hidden && <HiddenIcon />}
            {name}
            <MoreOutlined />
          </ActionMenu>
        </div>
        <div inert={block.hidden} className={isPale ? "opacity-50" : ""}>
          <RowsBlock
            block={withBlockDraft(block)}
            content={content}
            onBody={(body) => setBody(block, body)}
            onPick={(update) => setLinks(block, update)}
          />
        </div>
      </div>
    );
  };

  const showColumn = (blocks: Block[], row: Row, column: number) => {
    const side = row.sides?.[column] ?? "left";
    const kindItems = kinds.map((kind) => ({
      key: kind,
      label: text.kinds[kind],
      disabled: isUsed(kind, usedKinds),
      onClick: () => addBlock(kind, row, column),
    }));

    return (
      <div
        key={column}
        className="w-full min-w-0 @xl:not-first:ps-5 @xl:not-first:before:absolute @xl:not-first:before:inset-y-0 @xl:not-first:before:-ms-5 @xl:not-first:before:border-s @xl:not-first:before:border-border">
        <div className={`flex flex-col gap-5 ${sideClass[side]}`}>
          {blocks.map((block, index) => showBlock(block, row, column, index))}
          <ActionMenu
            id={addBlockId(row, column)}
            size="small"
            icon={<PlusOutlined />}
            className="-mx-2 px-2 text-tiny text-muted-foreground"
            items={kindItems}>
            {text.addBlock}
          </ActionMenu>
        </div>
      </div>
    );
  };

  const showRow = (row: Row, index: number) => {
    const isOpen = row.id === openId;
    const level = row.level ?? "top";

    return (
      <section key={row.id} aria-label={row.name}>
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2
            className={`flex min-w-0 items-center gap-2 text-base/[1.7] font-medium wrap-anywhere ${
              row.hidden ? "text-muted-foreground" : ""
            }`}>
            {row.hidden && <HiddenIcon />}
            {row.name}
          </h2>
          <ActionMenu
            id={row.id}
            icon={<MoreOutlined />}
            aria-label={optionsLabel(row.name, row.hidden)}
            items={rowMenu(row, index)}
          />
        </div>
        <div className={`@container rounded-md border p-5 max-sm:p-4 ${isOpen ? "border-primary" : "border-border"}`}>
          <div
            inert={row.hidden || (draft && isOpen)}
            className={`relative grid gap-x-5 gap-y-8 @xl:grid-cols-(--shares) ${levelClass[level]} ${
              row.hidden ? "opacity-50" : ""
            }`}
            style={gridStyle(row.widths)}>
            {row.columns.map((blocks, column) => showColumn(blocks, row, column))}
          </div>
        </div>
      </section>
    );
  };

  const shownRows = rows.map(withRowDraft);

  const switcher = (
    <Segmented options={views} value={view} onChange={setView} aria-label={text.view} className="self-start" />
  );

  if (view !== "edit") {
    const previewRows = openId ? changeBlock(shownRows, openId, withBlockDraft) : shownRows;

    return (
      <div className="flex flex-col gap-8">
        {switcher}
        {preview(previewRows, view === "phone")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {switcher}
      {shownRows.map(showRow)}
      <Button
        id={addRowId}
        icon={<PlusOutlined />}
        onClick={() => addRow(rows.length, addRowId)}
        className="self-start">
        {text.addRow}
      </Button>
    </div>
  );
}
