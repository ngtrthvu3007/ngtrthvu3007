"use client";
import { Typography } from "antd";
import type { ReactNode } from "react";

export const tableClass =
  "[&_.ant-table]:bg-transparent [&_td]:text-sm [&_td:first-child]:ps-0 [&_td:last-child]:pe-0 [&_th]:font-mono [&_th]:text-tiny [&_th]:font-normal [&_th:first-child]:ps-0 [&_th:last-child]:pe-0 [&_.ant-table-column-sorter]:text-muted-foreground [&_.ant-table-filter-trigger:not(.active)]:text-muted-foreground";

export const TitleLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Typography.Link
    href={href}
    className="text-sm font-medium underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-foreground in-[tr:hover]:decoration-foreground">
    {children}
  </Typography.Link>
);

export const MetaText = ({ children }: { children: ReactNode }) => (
  <span className="font-mono text-tiny whitespace-nowrap text-muted-foreground">{children}</span>
);
