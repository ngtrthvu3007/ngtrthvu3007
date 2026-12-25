"use client";
import { Typography } from "antd";
import type { ReactNode } from "react";

type AdminSectionProps = { title: string; children: ReactNode };

export function AdminSection({ title, children }: AdminSectionProps) {
  return (
    <section>
      <Typography.Title level={2} className="mb-5 border-b border-border pb-3 text-base/[1.7] font-medium">
        {title}
      </Typography.Title>
      {children}
    </section>
  );
}
