"use client";
import { ConfigProvider } from "antd";
import { createContext, type ReactNode, useContext, useState } from "react";
import { useTheme } from "tw-fuse/react";
import {
  antdTokens,
  type Area,
  type ColorId,
  type Mode,
  originalPalette,
  type Palette,
  paletteCss,
  withShades,
} from "@/lib/colors";

type ColorsControl = {
  draft: Palette;
  applied: Record<Area, Palette>;
  setColor: (mode: Mode, id: ColorId, color: string) => void;
  apply: (area: Area) => void;
  reset: () => void;
};

const ColorsContext = createContext<ColorsControl | null>(null);

export function ColorsProvider({ children }: { children: ReactNode }) {
  const { resolvedMode } = useTheme();
  const [draft, setDraft] = useState(originalPalette);
  const [applied, setApplied] = useState({ public: originalPalette, admin: originalPalette });

  const token = antdTokens(applied.admin, resolvedMode);

  return (
    <ColorsContext
      value={{
        draft,
        applied,
        setColor: (mode, id, color) =>
          setDraft((old) => ({ ...old, [mode]: { ...old[mode], ...withShades(id, color, mode, old[mode].surface) } })),
        apply: (area) => setApplied((old) => ({ ...old, [area]: draft })),
        reset: () => setDraft(originalPalette),
      }}>
      <style>{paletteCss(applied.admin)}</style>
      {/* No theme while nothing changed: the generated one is prebuilt for the first paint */}
      <ConfigProvider theme={Object.keys(token).length ? { token } : undefined}>{children}</ConfigProvider>
    </ColorsContext>
  );
}

export function useColors() {
  const context = useContext(ColorsContext);
  if (!context) throw new Error("useColors needs ColorsProvider");
  return context;
}
