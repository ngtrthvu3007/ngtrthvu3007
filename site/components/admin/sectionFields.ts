import type { ToolsDisplay } from "@/constants/tools";
import type { Field } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";

const { list: text } = adminMessages;

export const titleField = (value = ""): Field => ({ name: "title", label: text.title, value, required: true });
export const textField = (value = ""): Field => ({ name: "text", label: text.text, value });
export const toolsField = (value: string[] = []): Field => ({
  name: "tools",
  label: text.tools,
  value,
  from: "tools",
});

const displays: { value: ToolsDisplay; label: string }[] = [
  { value: "icon-label", label: text.iconLabel },
  { value: "label", label: text.labelOnly },
];
export const sectionTools = (
  value: string[] = [],
  display: ToolsDisplay = "icon-label",
  label = text.toolsDisplay,
): Field[] => [toolsField(value), { name: "toolsDisplay", label, value: display, options: displays }];

export const newSection = [titleField(), textField(), ...sectionTools()];
