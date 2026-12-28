"use client";
import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, type ButtonProps, Dropdown, type MenuProps } from "antd";
import { adminMessages } from "@/constants/adminMessages";

const { menu } = adminMessages;

type ActionMenuProps = Omit<ButtonProps, "id"> & { id: string; items: MenuProps["items"] };

// The menu takes the keyboard focus. When it closes, the focus goes back to its button, unless it is already elsewhere.
// Not at once: the Enter that chose from the menu would press the button too. By id: a moved button is a new element.
export const giveFocusBack = (id: string, from = "[role=menu]") =>
  setTimeout(() => {
    const { activeElement } = document;
    if (activeElement === document.body || activeElement?.closest(from)) document.getElementById(id)?.focus();
  });

export const hideItem = (hidden: boolean | undefined, onClick: () => void, disabled = false) => ({
  key: "toggle",
  icon: hidden ? <EyeOutlined /> : <EyeInvisibleOutlined />,
  label: hidden ? menu.show : menu.hide,
  disabled,
  onClick,
});

export const ActionMenu = ({ id, items, disabled, ...button }: ActionMenuProps) => (
  <Dropdown
    autoFocus
    destroyOnHidden
    disabled={disabled}
    onOpenChange={(open) => open || giveFocusBack(id)}
    trigger={["click"]}
    menu={{ items }}>
    <Button type="text" {...button} id={id} />
  </Dropdown>
);
