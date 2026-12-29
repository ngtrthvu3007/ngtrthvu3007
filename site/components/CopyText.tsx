import type { ReactNode } from "react";
import { messages } from "@/constants/messages";
import { Paragraph } from "./antd";

const { copy, copied } = messages.contact;

type CopyTextProps = { text: string; className?: string; children?: ReactNode };

export function CopyText({ text, className = "", children }: CopyTextProps) {
  return (
    <Paragraph
      copyable={{ text, icon: [`[ ${copy} ]`, `[ ${copied} ]`], tooltips: false }}
      className={`mb-0 [&_button]:font-mono [&_button]:text-tiny [&_button]:text-muted-foreground [&_button]:hover:text-foreground noscript:[&_button]:hidden ${className}`}>
      {children}
    </Paragraph>
  );
}
