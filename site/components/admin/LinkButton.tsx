"use client";
import { Button, type ButtonProps } from "antd";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

// Stays in the page, so edits that are not saved yet survive moving between screens
export function LinkButton({ href, ...props }: ButtonProps & { href: string }) {
  const router = useRouter();

  const open = (event: MouseEvent) => {
    // The browser opens these in a new tab or window
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;

    event.preventDefault();
    router.push(href);
  };

  return <Button {...props} href={href} onClick={open} />;
}
