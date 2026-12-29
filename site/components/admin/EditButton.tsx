import { EditOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { adminMessages } from "@/constants/adminMessages";
import { fillText } from "@/utils/text";
import { LinkButton } from "./LinkButton";

type EditButtonProps = { name: string; href?: string; onClick?: () => void };

// Opens the screen of the item when it has one, and the side panel when not
export function EditButton({ name, href, onClick }: EditButtonProps) {
  const button = {
    type: "text" as const,
    icon: <EditOutlined />,
    "aria-label": fillText(adminMessages.list.edit, { name }),
  };
  return href ? <LinkButton {...button} href={href} /> : <Button {...button} onClick={onClick} />;
}
