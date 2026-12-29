"use client";
import type { MouseEvent } from "react";
import { messages } from "@/constants/messages";
import { useAutoPlay } from "@/hooks";
import "./prose.css";

const { copy, copied } = messages.contact;

// How long the button says that it copied, in milliseconds
const copiedTime = 2000;

async function copyCode({ target }: MouseEvent) {
  const button = (target as Element).closest(".code-copy");
  const label = button?.querySelector("span");
  if (!button || !label) return;

  const code = button.parentElement?.querySelector("pre")?.textContent ?? "";
  await navigator.clipboard.writeText(code);

  label.textContent = copied;
  setTimeout(() => {
    label.textContent = copy;
  }, copiedTime);
}

// A text written in the editor of the admin
export function Prose({ html }: { html: string }) {
  const textRef = useAutoPlay();
  return <div ref={textRef} onClick={copyCode} className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
