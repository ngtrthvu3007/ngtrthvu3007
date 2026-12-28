"use client";
import { createContext, type Dispatch, type ReactNode, type SetStateAction, useContext, useState } from "react";
import type { ItemsUpdate } from "@/types/item";
import type { MasterKey } from "@/types/masterData";
import type { SiteData } from "@/types/site";

type Parts = Omit<SiteData, "colors">;
type Draft = Parts & {
  updateMaster: (key: MasterKey, update: ItemsUpdate) => void;
  setRows: Dispatch<SetStateAction<Parts["rows"]>>;
  setHome: Dispatch<SetStateAction<Parts["home"]>>;
  setProjects: Dispatch<SetStateAction<Parts["projects"]>>;
  setWriting: Dispatch<SetStateAction<Parts["writing"]>>;
  setSeo: Dispatch<SetStateAction<Parts["seo"]>>;
};

const DraftContext = createContext<Draft | null>(null);

// What the screens edit, kept while moving between them so that one preview can show it all. Colors has its own.
export function DraftProvider({ initial, children }: { initial: Parts; children: ReactNode }) {
  const [master, setMaster] = useState(initial.master);
  const [rows, setRows] = useState(initial.rows);
  const [home, setHome] = useState(initial.home);
  const [projects, setProjects] = useState(initial.projects);
  const [writing, setWriting] = useState(initial.writing);
  const [seo, setSeo] = useState(initial.seo);
  const updateMaster: Draft["updateMaster"] = (key, update) =>
    setMaster((old) => ({ ...old, [key]: { ...old[key], items: update(old[key].items) } }));

  return (
    <DraftContext
      value={{
        ...{ master, updateMaster, rows, setRows, home, setHome },
        ...{ projects, setProjects, writing, setWriting, seo, setSeo },
      }}>
      {children}
    </DraftContext>
  );
}

export function useDraft() {
  const context = useContext(DraftContext);
  if (!context) throw new Error("useDraft needs DraftProvider");
  return context;
}
