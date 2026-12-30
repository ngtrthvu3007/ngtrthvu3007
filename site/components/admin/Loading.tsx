"use client";
import { Flex, Spin } from "antd";
import { adminMessages } from "@/constants/adminMessages";

export function Loading({ className = "py-16" }: { className?: string }) {
  return (
    <Flex align="center" justify="center" role="status" aria-label={adminMessages.loading} className={className}>
      <Spin />
    </Flex>
  );
}
