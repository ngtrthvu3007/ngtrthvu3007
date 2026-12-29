"use client";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";

const { master: text } = adminMessages;

// How long the button shows how it went, in milliseconds
const resultTime = 2000;

const results = {
  copied: { label: text.copied, icon: <CheckOutlined /> },
  failed: { label: text.copyFailed, icon: <CloseOutlined /> },
};

type CopyButtonProps = { label: string; icon: ReactNode; copy: () => Promise<void> };

export function CopyButton({ label, icon, copy }: CopyButtonProps) {
  const [result, setResult] = useState<keyof typeof results>();
  const shown = result ? results[result] : { label, icon };

  const run = async () => {
    try {
      await copy();
      setResult("copied");
    } catch {
      setResult("failed");
    }

    setTimeout(() => setResult(undefined), resultTime);
  };

  return (
    <Button
      type="text"
      size="small"
      danger={result === "failed"}
      icon={shown.icon}
      aria-label={shown.label}
      title={shown.label}
      onClick={run}
    />
  );
}
