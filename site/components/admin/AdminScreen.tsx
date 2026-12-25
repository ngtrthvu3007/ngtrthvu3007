"use client";
import { Button, Flex, Typography } from "antd";
import Link from "next/link";
import type { ReactNode } from "react";
import { adminMessages } from "@/lib/adminMessages";
import { fill } from "@/lib/messages";
import { LinkButton } from "./LinkButton";

const { common } = adminMessages;

type AdminScreenProps = {
  title: string;
  lead?: string;
  parent?: { name: string; href: string };
  siteHref?: string;
  add?: { label: string; href: string };
  children: ReactNode;
};

export const AdminScreen = ({ title, lead, parent, siteHref, add, children }: AdminScreenProps) => (
  <>
    {parent && (
      <Link
        href={parent.href}
        className="mb-6 inline-block font-mono text-tiny text-muted-foreground hover:text-foreground">
        {fill(common.back, { name: parent.name })}
      </Link>
    )}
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
        {siteHref && (
          <Button href={siteHref} target="_blank">
            {common.open}
          </Button>
        )}
        {add && <LinkButton href={add.href}>{add.label}</LinkButton>}
        <Button type="primary" disabled>
          {common.save}
        </Button>
      </Flex>
    </Flex>
    <Flex vertical gap={48}>
      {children}
    </Flex>
  </>
);
