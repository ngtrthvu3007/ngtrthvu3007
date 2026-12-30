"use client";
import { Tabs } from "antd";
import { adminPath } from "@/constants/adminPath";
import type { MasterKey } from "@/types/masterData";
import { openScreen } from "@/utils/browser";
import { isMasterTab } from "@/utils/masterData";
import { keysOf } from "@/utils/object";
import { useDraft } from "./DraftProvider";
import { IconStore } from "./IconStore";
import { MasterList } from "./ItemList";
import { LogoSettings } from "./LogoSettings";

function TabContent({ type }: { type: MasterKey }) {
  if (type === "logo") return <LogoSettings />;
  if (type === "icons") return <IconStore />;

  return <MasterList type={type} />;
}

export function MasterTabs({ type }: { type: MasterKey }) {
  const { master } = useDraft();

  const tabLabel = (key: MasterKey) => {
    const { label, items } = master[key];

    return key === "logo" ? label : `${label} (${items.length})`;
  };

  const tabs = keysOf(master).filter(isMasterTab);
  const items = tabs.map((key) => ({
    key,
    label: tabLabel(key),
    children: key === type && <TabContent type={type} />,
  }));

  return (
    <Tabs
      activeKey={type}
      tabBarGutter={24}
      onChange={(key) => openScreen(`${adminPath}master/${key}/`)}
      items={items}
    />
  );
}
