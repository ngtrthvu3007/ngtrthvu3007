"use client";
import { createContext, type ReactNode, useContext, useState } from "react";
import type { ItemsUpdate } from "@/hooks/useItemList";
import type { MasterData, MasterKey } from "@/lib/masterData";

type Master = { master: MasterData; updateMaster: (key: MasterKey, update: ItemsUpdate) => void };

const MasterContext = createContext<Master | null>(null);

export function MasterDataProvider({ initial, children }: { initial: MasterData; children: ReactNode }) {
  const [master, setMaster] = useState(initial);
  const updateMaster: Master["updateMaster"] = (key, update) =>
    setMaster((current) => ({ ...current, [key]: { ...current[key], items: update(current[key].items) } }));

  return <MasterContext value={{ master, updateMaster }}>{children}</MasterContext>;
}

export function useMasterData() {
  const context = useContext(MasterContext);
  if (!context) throw new Error("useMasterData needs MasterDataProvider");
  return context;
}
