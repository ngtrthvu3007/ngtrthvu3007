"use client";
import { Button, type ButtonProps } from "antd";
import { followLink } from "@/utils/browser";

export function LinkButton({ href, ...props }: ButtonProps & { href: string }) {
  return <Button {...props} href={href} onClick={(event) => followLink(event, href)} />;
}
