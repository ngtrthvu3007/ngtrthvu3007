"use client";
import { Typography } from "antd";
import type { ReactNode } from "react";

type AdminSectionProps = { title: string; count?: number; className?: string; children: ReactNode };

export function AdminSection({ title, count, className = "", children }: AdminSectionProps) {
  return (
    <section className={className}>
      <Typography.Title
        level={2}
        className="mb-5 flex items-baseline gap-3 border-b border-border pb-3 text-base/[1.7] font-medium">
        {title}
        {count !== undefined && (
          <span className="font-mono text-tiny/none font-normal text-muted-foreground">{count}</span>
        )}
      </Typography.Title>
      {children}
    </section>
  );
}
