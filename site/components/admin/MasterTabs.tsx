"use client";
import { Tabs } from "antd";
import { useRouter } from "next/navigation";
import type { MasterKey } from "@/types/masterData";
import { isMasterTab } from "@/utils/masterData";
import { IconStore } from "./IconStore";
import { MasterList } from "./ItemList";
import { LogoSettings } from "./LogoSettings";
import { useDraft } from "./DraftProvider";

const contentOf = (type: MasterKey) => {
  if (type === "logo") return <LogoSettings />;
  return type === "icons" ? <IconStore /> : <MasterList type={type} />;
};

export function MasterTabs({ type }: { type: MasterKey }) {
  const { master } = useDraft();
  const router = useRouter();

  return (
    <Tabs
      activeKey={type}
      tabBarGutter={24}
      onChange={(key) => router.push(`/admin/master/${key}/`)}
      items={Object.entries(master)
        .filter(([key]) => isMasterTab(key))
        .map(([key, { label, items }]) => ({
          key,
          label: key === "logo" ? label : `${label} (${items.length})`,
          children: key === type && contentOf(type),
        }))}
    />
  );
}
