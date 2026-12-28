"use client";
import {
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  CloseOutlined,
  EditOutlined,
  ExportOutlined,
  LinkOutlined,
  MoreOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";
import type { PickedLink } from "@/types/layout";
import { itemActions } from "@/utils/itemActions";
import { fileIn, linksIn } from "@/utils/masterData";
import { fill } from "@/utils/text";
import { versionOf } from "../BuiltWith";
import { ToolIcon } from "../ToolIcon";
import { ActionMenu, giveFocusBack, hideItem } from "./ActionMenu";
import { HiddenIcon } from "./HiddenIcon";
import { useDraft } from "./DraftProvider";
import { plainFields } from "./ItemList";
import { useSidePanel } from "./SidePanel";

const { links: text, list, menu } = adminMessages;

export type PickedUpdate = (picked: PickedLink[]) => PickedLink[];
type PickedLinksProps = {
  id: string;
  picked: PickedLink[];
  onChange: (update: PickedUpdate) => void;
  inRow: boolean;
  // With the icon and the version, for the block that shows them
  full?: boolean;
};

// Links chosen from master data, placed as they are on the site: in a row or in a column.
// An edit changes the link everywhere. Removing one only takes it out of here.
export function PickedLinks({ id: listId, picked, onChange, inRow, full }: PickedLinksProps) {
  const { master, updateMaster } = useDraft();
  const { items: links, label: _label, ...options } = master.links;
  const { openId, openPanel } = useSidePanel();
  const items = linksIn(master, picked);
  const unused = links.filter(({ id }) => !items.some((item) => item.id === id));
  const pick = (chosen: PickedLink[]) => onChange(() => chosen.map(({ id, hidden }) => ({ id, hidden })));
  const add = (id: string) => onChange((old) => [...old, { id }]);
  const { remove, toggle, move } = itemActions((update) => pick(update(items)));
  const { save } = itemActions((update) => updateMaster("links", update));

  const edit = (item: Item, opener: string, isNew = false) =>
    openPanel({
      id: item.id,
      opener,
      title: isNew ? text.create : fill(list.edit, { name: item.label }),
      note: isNew ? text.createNote : text.editNote,
      fields: plainFields(item, options),
      onSave: (values) => {
        save(item, values);
        if (isNew) add(item.id);
      },
    });

  return (
    <ul className={`-mx-2 flex gap-1 ${inRow ? "flex-wrap items-center" : "flex-col items-start"}`}>
      {items.map((item, index) => {
        const { id, label, hidden, external } = item;
        const buttonId = `${listId}-${id}`;
        const icon = full && fileIn(master, item);
        return (
          <li key={id} className="max-w-full">
            <ActionMenu
              id={buttonId}
              title={item.detail}
              aria-label={fill(hidden ? menu.hiddenOptions : menu.options, { name: label })}
              className={`max-w-full px-2 font-mono text-sm ${id === openId ? "bg-surface" : ""}`}
              items={[
                { key: "edit", icon: <EditOutlined />, label: menu.edit, onClick: () => edit(item, buttonId) },
                hideItem(hidden, () => toggle(id)),
                {
                  key: "back",
                  icon: inRow ? <ArrowLeftOutlined /> : <ArrowUpOutlined />,
                  label: inRow ? menu.left : menu.up,
                  disabled: index === 0,
                  onClick: () => move(index, index - 1),
                },
                {
                  key: "forward",
                  icon: inRow ? <ArrowRightOutlined /> : <ArrowDownOutlined />,
                  label: inRow ? menu.right : menu.down,
                  disabled: index === items.length - 1,
                  onClick: () => move(index, index + 1),
                },
                { type: "divider" },
                {
                  key: "remove",
                  icon: <CloseOutlined />,
                  label: text.remove,
                  onClick: () => {
                    remove(id);
                    giveFocusBack(`${listId}-add`);
                  },
                },
              ]}>
              {hidden && <HiddenIcon />}
              {icon && <ToolIcon src={icon} />}
              <span className={`truncate ${hidden ? "opacity-50" : ""}`}>
                {label} {full && <span className="text-tiny text-muted-foreground">{versionOf(item)}</span>}
              </span>
              {external && <ExportOutlined className="text-xs text-muted-foreground" />}
              <MoreOutlined className="text-muted-foreground" />
            </ActionMenu>
          </li>
        );
      })}
      <li>
        <ActionMenu
          id={`${listId}-add`}
          icon={<PlusOutlined />}
          className="px-2 text-sm text-muted-foreground"
          items={[
            ...unused.map(({ id, label }) => ({ key: id, label, onClick: () => add(id) })),
            { type: "divider" },
            {
              key: "create",
              icon: <LinkOutlined />,
              label: text.create,
              onClick: () => edit({ id: crypto.randomUUID(), label: "" }, `${listId}-add`, true),
            },
          ]}>
          {text.add}
        </ActionMenu>
      </li>
    </ul>
  );
}
