"use client";
import { Fragment, type ReactNode, useState } from "react";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  PlusOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Empty, Flex, Popconfirm, Select, Switch, Tag } from "antd";
import { useCatalogs } from "@/hooks/useCatalogs";
import { useIconFile } from "@/hooks/useIconFile";
import { type Detail, type Field, type Item, type ItemsUpdate, useItemList } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import type { MasterKey } from "@/lib/masterData";
import { fill } from "@/lib/messages";
import { ToolIcon } from "../ToolIcon";
import { LinkButton } from "./LinkButton";
import { useMasterData } from "./MasterDataProvider";
import { SearchBox } from "./SearchBox";
import { useSidePanel } from "./SidePanel";

const { list: text, master: masterText } = adminMessages;

type ListOptions = {
  canAdd?: boolean;
  addLabel?: string;
  newFields?: Field[];
  detail?: Detail;
};
type ItemEditorProps = ListOptions & {
  items: Item[];
  onChange: (update: ItemsUpdate) => void;
  icon?: boolean;
  external?: boolean;
  extensions?: boolean;
  catalog?: boolean;
  canHide?: boolean;
  removeAsk?: string;
  picker?: ReactNode;
  searchLabel?: string;
};

const lineBelow = ({ label, detail, fields }: Item) => {
  const title = fields?.find(({ name }) => name === "title")?.value;
  return detail || (title !== label && title);
};

function ItemEditor({
  items,
  onChange,
  canAdd = true,
  addLabel = text.add,
  newFields,
  detail,
  icon,
  external,
  extensions,
  catalog,
  canHide = true,
  removeAsk = text.removeAsk,
  picker,
  searchLabel,
}: ItemEditorProps) {
  const { save, remove, toggle, move } = useItemList(onChange);
  const { openId, openPanel, closePanel } = useSidePanel();
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<string[]>([]);
  const wanted = query.trim().toLowerCase();
  const shown = items.filter((item) =>
    [item.label, item.detail, ...(item.extensions ?? [])].some((part) => part?.toLowerCase().includes(wanted)),
  );
  const { byCatalog } = useCatalogs();
  const fileOf = useIconFile();
  const groups =
    catalog || items.some(({ topics }) => topics)
      ? byCatalog(shown).filter(({ id, items: found }) => found.length || (catalog && id && !wanted))
      : [{ id: undefined, label: undefined, items: shown }];
  const { tools } = useMasterData().master;

  const plainFields = (item: Item): Field[] => [
    { name: "label", label: text.label, value: item.label, required: true },
    ...(catalog
      ? [{ name: "catalog", label: text.catalog, value: item.catalog, from: "catalogs" as const, required: true }]
      : []),
    ...(detail ? [{ ...detail, name: "detail", value: item.detail }] : []),
    ...(extensions
      ? [{ name: "extensions", label: text.extensions, value: item.extensions ?? [], extensions: true, required: true }]
      : []),
    ...(external ? [{ name: "external", label: text.external, value: item.external, toggle: true }] : []),
    ...(icon ? [{ name: "icon", label: text.icon, value: item.icon, from: "icons" as const }] : []),
  ];
  const edit = (item: Item, afterSave?: () => void) =>
    openPanel({
      id: item.id,
      title: item.label ? fill(text.edit, { name: item.label }) : addLabel,
      fields: item.fields ?? plainFields(item),
      onSave: (values) => {
        save(item, values);
        afterSave?.();
      },
    });
  const add = () => {
    const item = { id: crypto.randomUUID(), label: "", fields: newFields };
    edit(item, () => {
      setQuery("");
      setTimeout(() => {
        const row = document.querySelector(`[data-item="${item.id}"]`);
        const closedGroup = row?.closest("details:not([open])");
        closedGroup?.setAttribute("open", "");
        // A closed group first needs its half second to slide open
        setTimeout(() => row?.scrollIntoView({ block: "center" }), closedGroup ? 500 : 0);
      });
    });
  };
  const chosenTools = ({ fields = [] }: Item) =>
    fields.flatMap(({ from, value }) =>
      from === "tools" && Array.isArray(value)
        ? value.flatMap((id) => tools.items.find((tool) => tool.id === id) ?? [])
        : [],
    );

  return (
    <>
      <Flex wrap justify="end" gap="small" className="mb-3 empty:hidden">
        {searchLabel && <SearchBox label={searchLabel} value={query} onChange={setQuery} />}
        {picker}
        {canAdd && !picker && (
          <Button icon={<PlusOutlined />} onClick={add}>
            {addLabel}
          </Button>
        )}
      </Flex>
      {shown.length === 0 && (
        <Empty description={wanted ? text.noMatch : text.empty} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
      {groups.map(({ id = "none", label: groupLabel, items: found }) => {
        const list = (
          <ul>
            {found.map((item, index) => {
              const name = item.label;
              const below = lineBelow(item);
              const iconFile = fileOf(item);
              const chosen = chosenTools(item).map((tool) => ({ ...tool, src: fileOf(tool) }));
              const display = item.fields?.find((field) => field.name === "toolsDisplay")?.value;
              return (
                <li
                  key={item.id}
                  data-item={item.id}
                  className={`-mx-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-3 py-2 ${
                    item.id === openId ? "bg-surface" : ""
                  }`}>
                  {iconFile && <ToolIcon src={iconFile} />}
                  <div className={`min-w-0 flex-1 basis-60 ${item.hidden ? "opacity-50" : ""}`}>
                    <p className="text-sm font-medium wrap-anywhere">
                      {name}
                      {item.external && (
                        <ExportOutlined
                          className="ms-2 text-xs text-muted-foreground"
                          aria-label={text.external}
                          title={text.external}
                        />
                      )}
                    </p>
                    {below && (
                      <p className="truncate font-mono text-tiny text-muted-foreground" title={String(below)}>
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
                    {chosen.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-tiny/none text-muted-foreground">
                        {chosen.map(({ id, label, src }) =>
                          src && display !== "label" ? (
                            <ToolIcon key={id} src={src} alt={label} />
                          ) : (
                            <span key={id}>{label}</span>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                  <Flex align="center" className="ms-auto">
                    {canHide && (
                      <Switch
                        size="small"
                        className="me-2"
                        checked={!item.hidden}
                        onChange={() => toggle(item.id)}
                        aria-label={fill(text.visible, { name })}
                      />
                    )}
                    <Button
                      type="text"
                      icon={<ArrowUpOutlined />}
                      aria-label={fill(text.up, { name })}
                      disabled={index === 0 || Boolean(wanted)}
                      onClick={() => move(items.indexOf(item), items.indexOf(found[index - 1]))}
                    />
                    <Button
                      type="text"
                      icon={<ArrowDownOutlined />}
                      aria-label={fill(text.down, { name })}
                      disabled={index === found.length - 1 || Boolean(wanted)}
                      onClick={() => move(items.indexOf(item), items.indexOf(found[index + 1]))}
                    />
                    {item.href ? (
                      <LinkButton
                        type="text"
                        icon={<EditOutlined />}
                        aria-label={fill(text.edit, { name })}
                        href={item.href}
                      />
                    ) : (
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        aria-label={fill(text.edit, { name })}
                        onClick={() => edit(item)}
                      />
                    )}
                    {!item.fixed && (
                      <Popconfirm
                        title={fill(removeAsk, { name })}
                        onConfirm={() => {
                          if (item.id === openId) closePanel();
                          remove(item.id);
                        }}>
                        <Button type="text" danger icon={<DeleteOutlined />} aria-label={fill(text.remove, { name })} />
                      </Popconfirm>
                    )}
                  </Flex>
                </li>
              );
            })}
          </ul>
        );
        return groupLabel ? (
          <details
            key={id}
            open={Boolean(wanted) || !closed.includes(id)}
            onToggle={({ currentTarget: { open } }) =>
              wanted || setClosed((ids) => [...ids.filter((other) => other !== id), ...(open ? [] : [id])])
            }
            className="group mt-4 [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-y-clip motion-safe:details-content:transition-[height,content-visibility] details-content:transition-discrete motion-safe:details-content:duration-500 open:details-content:h-auto">
            <summary className="flex cursor-pointer list-none items-center gap-2 py-2 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
              <RightOutlined className="text-xs motion-safe:transition-transform motion-safe:duration-500 group-open:rotate-90" />
              <h2 className="text-sm">
                {groupLabel} ({found.length})
              </h2>
            </summary>
            {found.length ? list : <p className="py-2 text-sm text-muted-foreground">{text.empty}</p>}
          </details>
        ) : (
          <Fragment key={id}>{list}</Fragment>
        );
      })}
    </>
  );
}

export function ItemList({ items: initial, ...options }: ListOptions & { items: Item[] }) {
  const [items, setItems] = useState(initial);
  return <ItemEditor {...options} items={items} onChange={setItems} />;
}

export function MasterList({ type }: { type: MasterKey }) {
  const { master, updateMaster } = useMasterData();
  const { items, label, ...options } = master[type];

  return (
    <ItemEditor
      {...options}
      items={items}
      onChange={(update) => updateMaster(type, update)}
      canHide={false}
      searchLabel={fill(masterText.search, { name: label })}
      removeAsk={masterText.removeAsk}
    />
  );
}

// A list of items chosen from master data: names and addresses are only edited there
export function PickedList({ from, ids }: { from: MasterKey; ids: string[] }) {
  const { items: choices, label } = useMasterData().master[from];
  const [picked, setPicked] = useState<Pick<Item, "id" | "hidden">[]>(ids.map((id) => ({ id })));
  const items = picked.flatMap(({ id, hidden }) => {
    const choice = choices.find((item) => item.id === id);
    return choice ? [{ ...choice, hidden, href: `/admin/master/${from}/` }] : [];
  });
  const unused = choices.filter(({ id }) => !items.some((item) => item.id === id));

  return (
    <ItemEditor
      items={items}
      onChange={(update) => setPicked(update(items))}
      picker={
        <Select
          value={null}
          showSearch={{ optionFilterProp: "label" }}
          placeholder={fill(text.pick, { name: label })}
          aria-label={fill(text.pick, { name: label })}
          options={unused.map(({ id, label: name }) => ({ value: id, label: name }))}
          onChange={(id) => id && setPicked([...items, { id }])}
          className="w-72 max-w-full"
        />
      }
    />
  );
}
