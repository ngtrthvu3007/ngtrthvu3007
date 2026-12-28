import { EyeInvisibleOutlined } from "@ant-design/icons";
import { adminMessages } from "@/constants/adminMessages";

const { hidden } = adminMessages.menu;

export const HiddenIcon = () => (
  <EyeInvisibleOutlined className="text-muted-foreground" aria-label={hidden} title={hidden} />
);
