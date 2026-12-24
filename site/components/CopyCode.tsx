"use client";
import type { MouseEvent, ReactNode } from "react";
import { messages } from "@/lib/messages";

const { copy, copied } = messages.contact;

async function copyCode({ target }: MouseEvent) {
  const button = (target as Element).closest(".code-copy");
  const label = button?.querySelector("span");
  if (!button || !label) return;

  await navigator.clipboard.writeText(button.parentElement?.querySelector("pre")?.textContent ?? "");
  label.textContent = copied;
  setTimeout(() => (label.textContent = copy), 2000);
}

export function CopyCode({ children }: { children: ReactNode }) {
  return <div onClick={copyCode}>{children}</div>;
}
