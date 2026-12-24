"use client";
import { Flex, Typography } from "antd";
import type { ReactNode } from "react";

type AdminHeadingProps = { title: ReactNode; lead?: string; children?: ReactNode };

export function AdminHeading({ title, lead, children }: AdminHeadingProps) {
  return (
    <Flex
      wrap
      align="center"
      justify="space-between"
      gap="middle"
      className="sticky top-0 z-10 -mt-4 mb-6 bg-background py-4">
      <div>
        <Typography.Title level={1} className="text-2xl/tight font-medium tracking-tight">
          {title}
        </Typography.Title>
        {lead && (
          <Typography.Paragraph type="secondary" className="mt-2 mb-0 text-sm/[1.6]">
            {lead}
          </Typography.Paragraph>
        )}
      </div>
      <Flex wrap gap="small">
        {children}
      </Flex>
    </Flex>
  );
}
