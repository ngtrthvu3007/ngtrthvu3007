import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { Paragraph } from "./antd";

const { copy, copied } = messages.contact;

export function CopyText({
  text,
  className = "",
  children,
}: {
  text: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Paragraph
      copyable={{ text, icon: [`[ ${copy} ]`, `[ ${copied} ]`], tooltips: false }}
      className={`mb-0 [&_button]:font-mono [&_button]:text-tiny [&_button]:text-muted-foreground [&_button]:hover:text-foreground noscript:[&_button]:hidden ${className}`}>
      {children}
    </Paragraph>
  );
}
