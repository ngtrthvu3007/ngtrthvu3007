"use client";
import { Button, type ButtonProps } from "antd";
import { useRouter } from "next/navigation";

// Stays in the page, so edits that are not saved yet survive moving between screens
export function LinkButton({ href, ...props }: ButtonProps & { href: string }) {
  const router = useRouter();

  return (
    <Button
      {...props}
      href={href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        router.push(href);
      }}
    />
  );
}
