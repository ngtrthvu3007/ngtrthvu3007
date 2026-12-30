"use client";
import type { ComponentProps } from "react";
import { followLink } from "@/utils/browser";

// Not the link of Next: that one asks the server for every screen it shows a link to
export function AdminLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  return <a {...props} href={href} onClick={(event) => followLink(event, href)} />;
}
