"use client";
import {
  CloseOutlined,
  EditOutlined,
  ExportOutlined,
  LinkOutlined,
  MoreOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";
import type { PickedLink } from "@/types/layout";
import { itemActions } from "@/utils/items";
import { findImageFile, findLinks } from "@/utils/masterData";
import { fillText } from "@/utils/text";
import { findVersion } from "../BuiltWith";
import { ToolIcon } from "../ToolIcon";
import { ActionMenu, arrowItem, giveFocusBack, hideItem } from "./ActionMenu";
import { HiddenIcon } from "./HiddenIcon";
import { useDraft } from "./DraftProvider";
import { itemFields } from "./ItemList";
import { useSidePanel } from "./SidePanel";

const { links: text, list, menu } = adminMessages;

function toPickedLink({ id, hidden }: Item): PickedLink {
  return { id, hidden };
}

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
  const { openId, openPanel } = useSidePanel();

  const pickedItems = findLinks(master, picked);
  const unusedItems = master.links.items.filter(({ id }) => pickedItems.every((item) => item.id !== id));

  const { save } = itemActions((update) => updateMaster("links", update));
  const { remove, toggle, move } = itemActions((update) => {
    const next = update(pickedItems).map(toPickedLink);

    onChange(() => next);
  });

  const addButtonId = `${listId}-add`;
  const addLink = (id: string) => onChange((old) => old.concat({ id }));

  const openLink = (item: Item, opener: string, isNew = false) => {
    openPanel({
      id: item.id,
      opener,
      title: isNew ? text.create : fillText(list.edit, { name: item.label }),
      note: isNew ? text.createNote : text.editNote,
      fields: itemFields(item, master.links),
      onSave: (values) => {
        save(item, values);
        if (isNew) addLink(item.id);
      },
    });
  };

  const createLink = () => openLink({ id: crypto.randomUUID(), label: "" }, addButtonId, true);

  const removeLink = (id: string) => {
    remove(id);
    giveFocusBack(addButtonId);
  };

  const linkMenu = (item: Item, index: number, buttonId: string): MenuProps["items"] => [
    { key: "edit", icon: <EditOutlined />, label: menu.edit, onClick: () => openLink(item, buttonId) },
    hideItem(item.hidden, () => toggle(item.id)),
    arrowItem(inRow ? "left" : "up", index === 0, () => move(index, index - 1)),
    arrowItem(inRow ? "right" : "down", index === pickedItems.length - 1, () => move(index, index + 1)),
    { type: "divider" },
    { key: "remove", icon: <CloseOutlined />, label: text.remove, onClick: () => removeLink(item.id) },
  ];

  const unusedMenu: MenuProps["items"] = unusedItems.map(({ id, label }) => ({
    key: id,
    label,
    onClick: () => addLink(id),
  }));
  const createMenu: MenuProps["items"] = [
    { type: "divider" },
    { key: "create", icon: <LinkOutlined />, label: text.create, onClick: createLink },
  ];

  const showLink = (item: Item, index: number) => {
    const buttonId = `${listId}-${item.id}`;
    const isOpen = item.id === openId;
    const icon = full && findImageFile(master, item);

    return (
      <li key={item.id} className="max-w-full">
        <ActionMenu
          id={buttonId}
          title={item.detail}
          aria-label={fillText(item.hidden ? menu.hiddenOptions : menu.options, { name: item.label })}
          className={`max-w-full px-2 font-mono text-sm ${isOpen ? "bg-surface" : ""}`}
          items={linkMenu(item, index, buttonId)}>
          {item.hidden && <HiddenIcon />}
          {icon && <ToolIcon src={icon} />}
          <span className={`truncate ${item.hidden ? "opacity-50" : ""}`}>
            {item.label} {full && <span className="text-tiny text-muted-foreground">{findVersion(item)}</span>}
          </span>
          {item.external && <ExportOutlined className="text-xs text-muted-foreground" />}
          <MoreOutlined className="text-muted-foreground" />
        </ActionMenu>
      </li>
    );
  };

  return (
    <ul className={`-mx-2 flex gap-1 ${inRow ? "flex-wrap items-center" : "flex-col items-start"}`}>
      {pickedItems.map(showLink)}
      <li>
        <ActionMenu
          id={addButtonId}
          icon={<PlusOutlined />}
          className="px-2 text-sm text-muted-foreground"
          items={unusedMenu.concat(createMenu)}>
          {text.add}
        </ActionMenu>
      </li>
    </ul>
  );
}
