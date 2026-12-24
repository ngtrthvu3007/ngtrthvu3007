"use client";
import { Button, Result } from "antd";
import { adminMessages } from "@/lib/adminMessages";

const { errors } = adminMessages;

export default function PanelError() {
  return (
    <Result
      status="warning"
      title={errors.load}
      extra={<Button onClick={() => location.reload()}>{errors.retry}</Button>}
    />
  );
}
