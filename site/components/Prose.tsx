"use client";
import type { MouseEvent } from "react";
import { messages } from "@/constants/messages";
import { useAutoPlay } from "@/hooks";
import "./prose.css";

const { copy, copied } = messages.contact;

async function copyCode({ target }: MouseEvent) {
  const button = (target as Element).closest(".code-copy");
  const label = button?.querySelector("span");
  if (!button || !label) return;

  await navigator.clipboard.writeText(button.parentElement?.querySelector("pre")?.textContent ?? "");
  label.textContent = copied;
  setTimeout(() => (label.textContent = copy), 2000);
}

// A text written in the editor of the admin
export function Prose({ html }: { html: string }) {
  const textRef = useAutoPlay();
  return <div ref={textRef} onClick={copyCode} className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
