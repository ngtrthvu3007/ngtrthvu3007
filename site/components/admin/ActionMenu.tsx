"use client";
import {
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Button, type ButtonProps, Dropdown, type MenuProps } from "antd";
import { adminMessages } from "@/constants/adminMessages";

const { menu } = adminMessages;

type ActionMenuProps = Omit<ButtonProps, "id"> & { id: string; items: MenuProps["items"] };

// The menu takes the keyboard focus. When it closes, the focus goes back to its button, unless it is already elsewhere.
// Not at once: the Enter that chose from the menu would press the button too. By id: a moved button is a new element.
export function giveFocusBack(id: string, from = "[role=menu]") {
  setTimeout(() => {
    const { activeElement } = document;
    const isLost = activeElement === document.body;
    const isStillInside = activeElement?.closest(from);

    if (isLost || isStillInside) document.getElementById(id)?.focus();
  });
}

export function hideItem(hidden: boolean | undefined, onClick: () => void, disabled = false) {
  return {
    key: "toggle",
    icon: hidden ? <EyeOutlined /> : <EyeInvisibleOutlined />,
    label: hidden ? menu.show : menu.hide,
    disabled,
    onClick,
  };
}

const arrows = {
  up: <ArrowUpOutlined />,
  down: <ArrowDownOutlined />,
  left: <ArrowLeftOutlined />,
  right: <ArrowRightOutlined />,
};

export function arrowItem(direction: keyof typeof arrows, disabled: boolean, onClick: () => void) {
  return { key: direction, icon: arrows[direction], label: menu[direction], disabled, onClick };
}

export function ActionMenu({ id, items, disabled, ...button }: ActionMenuProps) {
  const afterChange = (open: boolean) => {
    if (!open) giveFocusBack(id);
  };

  return (
    <Dropdown
      autoFocus
      destroyOnHidden
      disabled={disabled}
      onOpenChange={afterChange}
      trigger={["click"]}
      menu={{ items }}>
      <Button type="text" {...button} id={id} />
    </Dropdown>
  );
}
