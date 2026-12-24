"use client";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useModeSwitch } from "@/hooks/useModeSwitch";

export function ModeSwitch() {
  const { dark, label, toggle } = useModeSwitch();

  return (
    <Button
      type="text"
      icon={dark ? <SunOutlined /> : <MoonOutlined />}
      aria-label={label}
      title={label}
      onClick={toggle}
    />
  );
}
