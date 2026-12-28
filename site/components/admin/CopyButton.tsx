"use client";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";

const { master: text } = adminMessages;

const results = {
  copied: { label: text.copied, icon: <CheckOutlined /> },
  failed: { label: text.copyFailed, icon: <CloseOutlined /> },
};

export function CopyButton({ label, icon, copy }: { label: string; icon: ReactNode; copy: () => Promise<void> }) {
  const [result, setResult] = useState<keyof typeof results>();
  const shown = result ? results[result] : { label, icon };

  const run = async () => {
    setResult(
      await copy().then(
        () => "copied" as const,
        () => "failed" as const,
      ),
    );
    setTimeout(() => setResult(undefined), 2000);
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
