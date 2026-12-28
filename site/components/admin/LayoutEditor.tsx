"use client";
import {
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  EditOutlined,
  InsertRowAboveOutlined,
  InsertRowBelowOutlined,
  MoreOutlined,
  PlusOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import { Button, Segmented } from "antd";
import { type CSSProperties, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { levelClass, sideClass } from "@/constants/layout";
import type { Block, Kind, Row } from "@/types/layout";
import { moved } from "@/utils/items";
import { blocksOf, changeBlock, fillsColumn, gridColumns, holdsContent, placeBlock } from "@/utils/layout";
import { optionsOf } from "@/utils/object";
import { fill } from "@/utils/text";
import { ActionMenu, giveFocusBack, hideItem } from "./ActionMenu";
import { useDraft } from "./DraftProvider";
import { HiddenIcon } from "./HiddenIcon";
import { LayoutBlock } from "./LayoutBlock";
import { fieldsOf, newBlock, rowFields, rowFrom } from "./layoutFields";
import { type HomeContent, LayoutPreview } from "./LayoutPreview";
import { useSidePanel } from "./SidePanel";

const { layout: text, list, menu } = adminMessages;

// Page content is always there, so it cannot be added
const kinds: Kind[] = ["logo", "links", "text", "contact", "image", "notes", "builtWith"];
// The site has one address for the contact form
const onlyOnce: Kind[] = ["contact"];

type View = keyof typeof text.views;
const views = optionsOf(text.views);

export function LayoutEditor({ content }: { content: HomeContent }) {
  const { rows, setRows } = useDraft();
  const [view, setView] = useState<View>("edit");
  const { openId, draft, openPanel, closePanel } = useSidePanel();
  const used = blocksOf(rows).map(({ kind }) => kind);

  const changeRow = (id: string, change: (row: Row) => Row) =>
    setRows((old) => old.map((row) => (row.id === id ? change(row) : row)));
  const moveRow = (from: number, to: number) => setRows(moved(rows, from, to));
  const confirmed = (name: string) => window.confirm(fill(list.removeAsk, { name }));

  // What the open panel says so far. Only for the eye: the menus work on the saved rows.
  const drafted = (block: Block) => (draft && block.id === openId ? { ...block, values: draft } : block);
  const draftedRow = (row: Row) => (draft && row.id === openId ? rowFrom(row, draft) : row);
  const addRow = (index: number, opener: string) => {
    const row: Row = { id: crypto.randomUUID(), name: "", widths: "1", columns: [[]] };
    openPanel({
      id: row.id,
      opener,
      title: text.addRow,
      fields: rowFields(row),
      onSave: (values) => setRows((old) => old.toSpliced(index, 0, rowFrom(row, values))),
    });
  };
  const editBlock = (block: Block) =>
    openPanel({
      id: block.id,
      opener: block.id,
      title: fill(list.edit, { name: text.kinds[block.kind] }),
      fields: fieldsOf(block),
      live: true,
      onSave: (values) => setRows((old) => changeBlock(old, block.id, (now) => ({ ...now, values }))),
    });
  const addBlock = (kind: Kind, row: Row, column: number) => {
    const block = newBlock(kind);
    setRows((old) => placeBlock(old, block, row.id, column));
    if (fieldsOf(block).length) editBlock(block);
  };

  const rowMenu = (row: Row, index: number) => {
    const fixed = holdsContent(row);
    return [
      {
        key: "edit",
        icon: <EditOutlined />,
        label: text.editRow,
        onClick: () =>
          openPanel({
            id: row.id,
            opener: row.id,
            title: fill(list.edit, { name: row.name }),
            fields: rowFields(row),
            live: true,
            onSave: (values) => changeRow(row.id, (now) => rowFrom(now, values)),
          }),
      },
      hideItem(row.hidden, () => changeRow(row.id, (now) => ({ ...now, hidden: !now.hidden })), fixed),
      {
        key: "up",
        icon: <ArrowUpOutlined />,
        label: menu.up,
        disabled: index === 0,
        onClick: () => moveRow(index, index - 1),
      },
      {
        key: "down",
        icon: <ArrowDownOutlined />,
        label: menu.down,
        disabled: index === rows.length - 1,
        onClick: () => moveRow(index, index + 1),
      },
      { type: "divider" as const },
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
      { type: "divider" as const },
      {
        key: "remove",
        icon: <DeleteOutlined />,
        label: menu.remove,
        danger: true,
        disabled: fixed,
        onClick: () => {
          if (!confirmed(row.name)) return;
          if ([row, ...blocksOf([row])].some(({ id }) => id === openId)) closePanel();
          setRows(rows.filter(({ id }) => id !== row.id));
          const next = rows[index + 1] ?? rows[index - 1];
          if (next) giveFocusBack(next.id);
        },
      },
    ];
  };

  const blockMenu = (block: Block, row: Row, column: number, index: number) => {
    const fixed = block.kind === "content";
    const place = (rowId: string, toColumn: number, toIndex?: number) =>
      setRows((old) => placeBlock(old, block, rowId, toColumn, toIndex));
    return [
      {
        key: "edit",
        icon: <EditOutlined />,
        label: menu.edit,
        disabled: !fieldsOf(block).length,
        onClick: () => editBlock(block),
      },
      hideItem(
        block.hidden,
        () => setRows((old) => changeBlock(old, block.id, (now) => ({ ...now, hidden: !now.hidden }))),
        fixed,
      ),
      {
        key: "up",
        icon: <ArrowUpOutlined />,
        label: menu.up,
        disabled: index === 0,
        onClick: () => place(row.id, column, index - 1),
      },
      {
        key: "down",
        icon: <ArrowDownOutlined />,
        label: menu.down,
        disabled: !row.columns[column]?.[index + 1],
        onClick: () => place(row.id, column, index + 1),
      },
      {
        key: "left",
        icon: <ArrowLeftOutlined />,
        label: text.columnLeft,
        disabled: column === 0,
        onClick: () => place(row.id, column - 1),
      },
      {
        key: "right",
        icon: <ArrowRightOutlined />,
        label: text.columnRight,
        disabled: column === row.columns.length - 1,
        onClick: () => place(row.id, column + 1),
      },
      {
        key: "row",
        icon: <SwapOutlined rotate={90} />,
        label: text.toRow,
        disabled: rows.length === 1,
        // The inside of a hidden row is disabled, so nothing moves into it
        children: rows
          .filter(({ id }) => id !== row.id)
          .map(({ id, name, hidden }) => ({
            key: id,
            label: name,
            disabled: hidden,
            onClick: () => place(id, 0),
          })),
      },
      { type: "divider" as const },
      {
        key: "remove",
        icon: <DeleteOutlined />,
        label: menu.remove,
        danger: true,
        disabled: fixed,
        onClick: () => {
          if (!confirmed(text.kinds[block.kind])) return;
          if (block.id === openId) closePanel();
          setRows((old) => changeBlock(old, block.id, () => undefined));
          giveFocusBack(`${row.id}-${column}-add`);
        },
      },
    ];
  };

  const switcher = (
    <Segmented options={views} value={view} onChange={setView} aria-label={text.view} className="self-start" />
  );
  const shown = rows.map(draftedRow);

  if (view !== "edit")
    return (
      <div className="flex flex-col gap-8">
        {switcher}
        <LayoutPreview rows={changeBlock(shown, openId ?? "", drafted)} content={content} phone={view === "phone"} />
      </div>
    );

  return (
    <div className="flex flex-col gap-8">
      {switcher}
      {shown.map((row, index) => (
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
              aria-label={fill(row.hidden ? menu.hiddenOptions : menu.options, { name: row.name })}
              items={rowMenu(row, index)}
            />
          </div>
          <div
            className={`@container rounded-md border p-5 max-sm:p-4 ${
              row.id === openId ? "border-primary" : "border-border"
            }`}>
            <div
              inert={row.hidden || (draft && row.id === openId)}
              className={`relative grid gap-x-5 gap-y-8 @xl:grid-cols-(--shares) ${levelClass[row.level ?? "top"]} ${
                row.hidden ? "opacity-50" : ""
              }`}
              style={{ "--shares": gridColumns(row.widths) } as CSSProperties}>
              {row.columns.map((blocks, column) => (
                <div
                  key={column}
                  className="w-full min-w-0 @xl:not-first:ps-5 @xl:not-first:before:absolute @xl:not-first:before:inset-y-0 @xl:not-first:before:-ms-5 @xl:not-first:before:border-s @xl:not-first:before:border-border">
                  <div className={`flex flex-col gap-5 ${sideClass[row.sides?.[column] ?? "left"]}`}>
                    {blocks.map((block, at) => {
                      const name = text.kinds[block.kind];
                      return (
                        <div key={block.id} className={fillsColumn(block) ? "w-full text-start" : "max-w-full"}>
                          {/* Contained, so that a row lines up by the text of the block and not by this button */}
                          <div className="contain-layout">
                            <ActionMenu
                              id={block.id}
                              size="small"
                              aria-label={fill(block.hidden ? menu.hiddenOptions : menu.options, { name })}
                              className={`-ms-2 mb-1 px-2 text-tiny text-muted-foreground ${
                                block.id === openId ? "bg-surface" : ""
                              }`}
                              items={blockMenu(block, row, column, at)}>
                              {block.hidden && <HiddenIcon />}
                              {name}
                              <MoreOutlined />
                            </ActionMenu>
                          </div>
                          <div inert={block.hidden} className={block.hidden && !row.hidden ? "opacity-50" : ""}>
                            <LayoutBlock
                              block={drafted(block)}
                              notes={content.notes}
                              onPick={(update) =>
                                setRows((old) =>
                                  changeBlock(old, block.id, (now) => ({ ...now, links: update(now.links ?? []) })),
                                )
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                    <ActionMenu
                      id={`${row.id}-${column}-add`}
                      size="small"
                      icon={<PlusOutlined />}
                      className="-mx-2 px-2 text-tiny text-muted-foreground"
                      items={kinds.map((kind) => ({
                        key: kind,
                        label: text.kinds[kind],
                        disabled: onlyOnce.includes(kind) && used.includes(kind),
                        onClick: () => addBlock(kind, row, column),
                      }))}>
                      {text.addBlock}
                    </ActionMenu>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
      <Button
        id="add-row"
        icon={<PlusOutlined />}
        onClick={() => addRow(rows.length, "add-row")}
        className="self-start">
        {text.addRow}
      </Button>
    </div>
  );
}
