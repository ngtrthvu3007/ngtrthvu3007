"use client";
import { Tabs } from "antd";
import { useRouter } from "next/navigation";
import { isMasterTab, type MasterKey } from "@/lib/masterData";
import { IconStore } from "./IconStore";
import { MasterList } from "./ItemList";
import { useMasterData } from "./MasterDataProvider";

export function MasterTabs({ type }: { type: MasterKey }) {
  const { master } = useMasterData();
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
          label: `${label} (${items.length})`,
          children: key === type && (type === "icons" ? <IconStore /> : <MasterList type={type} />),
        }))}
    />
  );
}
