"use client";
import { createContext, type ReactNode, useContext, useState } from "react";
import type { ItemsUpdate } from "@/types/item";
import type { MasterKey } from "@/types/masterData";
import type { SiteData } from "@/types/site";

type Parts = Omit<SiteData, "colors">;
type Draft = Parts & {
  // All of them together, to save
  parts: Parts;
  changePart: <Key extends keyof Parts>(key: Key, update: (old: Parts[Key]) => Parts[Key]) => void;
  updateMaster: (key: MasterKey, update: ItemsUpdate) => void;
};

const DraftContext = createContext<Draft | null>(null);

// What the screens edit, kept while moving between them so that one preview can show it all. Colors has its own.
export function DraftProvider({ initial, children }: { initial: Parts; children: ReactNode }) {
  const [parts, setParts] = useState(initial);

  const changePart: Draft["changePart"] = (key, update) => {
    setParts((old) => ({ ...old, [key]: update(old[key]) }));
  };

  const updateMaster: Draft["updateMaster"] = (key, update) => {
    changePart("master", (master) => {
      const list = master[key];

      return { ...master, [key]: { ...list, items: update(list.items) } };
    });
  };

  return <DraftContext value={{ ...parts, parts, changePart, updateMaster }}>{children}</DraftContext>;
}

export function useDraft() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("useDraft needs DraftProvider");
  return context;
}
