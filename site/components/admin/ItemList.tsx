"use client";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  ExportOutlined,
  PlusOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Empty, Flex, Popconfirm, Switch, Tag } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { useCatalogs } from "@/hooks/admin";
import type { Field, Item, ItemsUpdate } from "@/types/item";
import type { MasterKey, MasterType } from "@/types/masterData";
import { itemActions } from "@/utils/items";
import { findImageFile } from "@/utils/masterData";
import { fillText, matchesQuery } from "@/utils/text";
import { ToolIcon } from "../ToolIcon";
import { useDraft } from "./DraftProvider";
import { EditButton } from "./EditButton";
import { HiddenIcon } from "./HiddenIcon";
import { SearchBox } from "./SearchBox";
import { useSidePanel } from "./SidePanel";

const { links: linksText, list: text, master: masterText } = adminMessages;

// How long a group takes to slide open, in milliseconds
const openTime = 500;

// What a list keeps of its items besides the label
type ItemOptions = Omit<MasterType, "label" | "items">;

export function itemFields(item: Item, options: ItemOptions) {
  const fields: Field[] = [{ name: "label", label: text.label, value: item.label, required: true }];

  if (options.short) {
    fields.push({ name: "short", label: text.short, value: item.short, required: true });
  }
  if (options.catalog) {
    fields.push({ name: "catalog", label: text.catalog, value: item.catalog, from: "catalogs", required: true });
  }
  if (options.detail) {
    fields.push({ ...options.detail, name: "detail", value: item.detail });
  }
  if (options.extensions) {
    fields.push({
      name: "extensions",
      label: text.extensions,
      value: item.extensions ?? [],
      extensions: true,
      required: true,
    });
  }
  if (options.external) {
    fields.push({ name: "external", label: text.external, value: item.external, toggle: true });
  }
  if (options.icon) {
    fields.push({ name: "icon", label: text.icon, value: item.icon, from: "icons" });
  }
  if (options.picture) {
    fields.push({ name: "picture", label: text.picture, value: item.picture, from: "images" });
  }
  if (options.version) {
    fields.push({ name: "version", label: linksText.version, value: item.version, hint: linksText.versionHint });
  }

  return fields;
}

function matchesItem({ label, detail, extensions = [] }: Item, query: string) {
  return matchesQuery(query, [label, detail].concat(extensions));
}

// The line under the name. A title that only repeats the name is left out.
function secondLine({ label, detail, fields }: Item) {
  if (detail) return detail;

  const title = fields?.find(({ name }) => name === "title")?.value;

  return title === label ? "" : String(title ?? "");
}

// A new item can be far down, or in a group that is closed
function showItem(id: string) {
  const row = document.querySelector(`[data-item="${id}"]`);
  const closedGroup = row?.closest("details:not([open])");

  closedGroup?.setAttribute("open", "");
  setTimeout(() => row?.scrollIntoView({ block: "center" }), closedGroup ? openTime : 0);
}

function ItemText({ item }: { item: Item }) {
  const below = secondLine(item);

  return (
    <div className={`min-w-0 flex-1 basis-60 ${item.hidden ? "opacity-50" : ""}`}>
      <p className="text-sm font-medium wrap-anywhere">
        {item.label}
        {item.external && (
          <ExportOutlined
            className="ms-2 text-xs text-muted-foreground"
            aria-label={text.external}
            title={text.external}
          />
        )}
      </p>
      {below && (
        <p className="truncate font-mono text-tiny text-muted-foreground" title={below}>
          {below}
        </p>
      )}
      {item.extensions && (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {item.extensions.map((extension) => (
            <Tag key={extension} className="m-0 font-mono text-tiny">
              {extension}
            </Tag>
          ))}
        </div>
      )}
    </div>
  );
}

type ItemRowProps = {
  item: Item;
  isOpen: boolean;
  canHide: boolean;
  canMove: boolean;
  removeAsk: string;
  onToggle: () => void;
  // Nothing when the item cannot move that way
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onEdit: () => void;
  onRemove: () => void;
};

function ItemRow({
  item,
  isOpen,
  canHide,
  canMove,
  removeAsk,
  onToggle,
  onMoveUp,
  onMoveDown,
  onEdit,
  onRemove,
}: ItemRowProps) {
  const { master } = useDraft();
  const name = item.label;
  const iconFile = findImageFile(master, item);

  return (
    <li
      data-item={item.id}
      className={`row-line -mx-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 ${isOpen ? "bg-surface" : ""}`}>
      {iconFile && (
        <span className={item.hidden ? "opacity-50" : ""}>
          <ToolIcon src={iconFile} />
        </span>
      )}
      <ItemText item={item} />
      <Flex align="center" className="ms-auto">
        {item.hidden && (
          <span className="me-2 text-sm">
            <HiddenIcon />
          </span>
        )}
        {canHide && !item.fixed && (
          <Switch
            size="small"
            className="me-2 after:absolute after:-inset-2"
            checked={!item.hidden}
            onChange={onToggle}
            aria-label={fillText(text.visible, { name })}
          />
        )}
        {canMove && (
          <>
            <Button
              type="text"
              icon={<ArrowUpOutlined />}
              aria-label={fillText(text.up, { name })}
              disabled={!onMoveUp}
              onClick={onMoveUp}
            />
            <Button
              type="text"
              icon={<ArrowDownOutlined />}
              aria-label={fillText(text.down, { name })}
              disabled={!onMoveDown}
              onClick={onMoveDown}
            />
          </>
        )}
        <EditButton name={name} href={item.href} onClick={onEdit} />
        {!item.fixed && !item.kept && (
          <Popconfirm title={fillText(removeAsk, { name })} onConfirm={onRemove}>
            <Button type="text" danger icon={<DeleteOutlined />} aria-label={fillText(text.remove, { name })} />
          </Popconfirm>
        )}
      </Flex>
    </li>
  );
}

type ItemEditorProps = {
  items: Item[];
  onChange: (update: ItemsUpdate) => void;
  options?: ItemOptions;
  addLabel?: string;
  newFields?: Field[];
  canHide?: boolean;
  canMove?: boolean;
  removeAsk?: string;
  searchLabel?: string;
};

export function ItemEditor({
  items,
  onChange,
  options = {},
  addLabel = text.add,
  newFields,
  canHide = true,
  canMove = true,
  removeAsk = text.removeAsk,
  searchLabel,
}: ItemEditorProps) {
  const { save, remove, toggle, move } = itemActions(onChange);
  const { openId, openPanel, closePanel } = useSidePanel();
  const { groupByCatalog } = useCatalogs();
  const [query, setQuery] = useState("");
  const [closedGroups, setClosedGroups] = useState<string[]>([]);

  const searching = Boolean(query.trim());
  const shown = items.filter((item) => matchesItem(item, query));

  const openEditor = (item: Item, afterSave?: () => void) => {
    openPanel({
      id: item.id,
      title: item.label ? fillText(text.edit, { name: item.label }) : addLabel,
      fields: item.fields ?? itemFields(item, options),
      onSave: (values) => {
        save(item, values);
        afterSave?.();
      },
    });
  };

  const addItem = () => {
    const item: Item = { id: crypto.randomUUID(), label: "", fields: newFields };

    openEditor(item, () => {
      setQuery("");
      setTimeout(() => showItem(item.id));
    });
  };

  const deleteItem = ({ id }: Item) => {
    if (id === openId) closePanel();

    remove(id);
  };

  // The neighbour on the screen can be further away in the whole list, which has the other catalogs too
  const moveTo = (item: Item, neighbour?: Item) => {
    if (!neighbour || searching) return undefined;

    return () => move(items.indexOf(item), items.indexOf(neighbour));
  };

  const rememberGroup = (id: string, open: boolean) => {
    // A search opens every group, whatever was closed before
    if (searching) return;

    setClosedGroups((ids) => {
      const others = ids.filter((other) => other !== id);

      return open ? others : others.concat(id);
    });
  };

  const showList = (listItems: Item[]) => (
    <ul>
      {listItems.map((item, index) => (
        <ItemRow
          key={item.id}
          item={item}
          isOpen={item.id === openId}
          canHide={canHide}
          canMove={canMove}
          removeAsk={removeAsk}
          onToggle={() => toggle(item.id)}
          onMoveUp={moveTo(item, listItems[index - 1])}
          onMoveDown={moveTo(item, listItems[index + 1])}
          onEdit={() => openEditor(item)}
          onRemove={() => deleteItem(item)}
        />
      ))}
    </ul>
  );

  const showGroup = (id: string, label: string, groupItems: Item[]) => (
    <details
      key={id}
      open={searching || !closedGroups.includes(id)}
      onToggle={({ currentTarget }) => rememberGroup(id, currentTarget.open)}
      className="group mt-4 [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-y-clip motion-safe:details-content:transition-[height,content-visibility] details-content:transition-discrete motion-safe:details-content:duration-500 open:details-content:h-auto">
      <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
        <RightOutlined className="text-xs motion-safe:transition-transform motion-safe:duration-500 group-open:rotate-90" />
        <h2 className="text-sm">
          {label} ({groupItems.length})
        </h2>
      </summary>
      {groupItems.length > 0 ? (
        showList(groupItems)
      ) : (
        <p className="py-2 text-sm text-muted-foreground">{text.empty}</p>
      )}
    </details>
  );

  // An empty catalog is still shown, to see that it is there, but not among the results of a search
  const showCatalogs = () =>
    groupByCatalog(shown)
      .filter((group) => group.items.length > 0 || (group.id && !searching))
      .map((group) => showGroup(group.id ?? "none", group.label, group.items));

  return (
    <>
      <Flex wrap justify="end" gap="small" className="mb-3 empty:hidden">
        {searchLabel && <SearchBox label={searchLabel} value={query} onChange={setQuery} />}
        <Button icon={<PlusOutlined />} onClick={addItem}>
          {addLabel}
        </Button>
      </Flex>
      {shown.length === 0 && (
        <Empty description={searching ? text.noMatch : text.empty} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
      {options.catalog ? showCatalogs() : showList(shown)}
    </>
  );
}

export function MasterList({ type }: { type: MasterKey }) {
  const { master, updateMaster } = useDraft();
  const list = master[type];

  return (
    <ItemEditor
      items={list.items}
      options={list}
      onChange={(update) => updateMaster(type, update)}
      canHide={false}
      searchLabel={fillText(masterText.search, { name: list.label })}
      removeAsk={masterText.removeAsk}
    />
  );
}
