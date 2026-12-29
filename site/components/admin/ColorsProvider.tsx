"use client";
import { ConfigProvider } from "antd";
import { createContext, type ReactNode, useContext, useState } from "react";
import { useTheme } from "tw-fuse/react";
import { originalPalette, sourceModes } from "@/constants/colors";
import type { Area, ColorId, Mode, Palette, Source } from "@/types/colors";
import type { SiteData } from "@/types/site";
import { antdTokens, paletteCss, withShades } from "@/utils/colors";

type ColorsControl = {
  draft: Palette;
  sources: Record<Source, Palette>;
  setColor: (mode: Mode, id: ColorId, color: string) => void;
  apply: (area: Area) => void;
  startFrom: (source: Source) => void;
};

const ColorsContext = createContext<ColorsControl | null>(null);

export function ColorsProvider({ initial, children }: { initial: SiteData["colors"]; children: ReactNode }) {
  const { resolvedMode } = useTheme();
  const [draft, setDraft] = useState(initial.draft);
  const [sources, setSources] = useState({
    public: initial.public,
    admin: initial.admin,
    original: originalPalette,
  });

  const setColor = (mode: Mode, id: ColorId, color: string) => {
    setDraft((old) => {
      const colors = old[mode];
      const changed = withShades(id, color, mode, colors.surface);

      return { ...old, [mode]: { ...colors, ...changed } };
    });
  };

  const apply = (area: Area) => {
    setSources((old) => ({ ...old, [area]: draft }));
  };

  // The public site has no dark colours, so starting from it leaves the dark ones of the draft alone
  const startFrom = (source: Source) => {
    const next = { ...draft };

    for (const mode of sourceModes[source]) {
      next[mode] = sources[source][mode];
    }

    setDraft(next);
  };

  const token = antdTokens(sources.admin, resolvedMode);
  const hasChanges = Object.keys(token).length > 0;

  return (
    <ColorsContext value={{ draft, sources, setColor, apply, startFrom }}>
      <style>{paletteCss(sources.admin)}</style>
      {/* No theme while nothing changed: the generated one is prebuilt for the first paint */}
      <ConfigProvider theme={hasChanges ? { token } : undefined}>{children}</ConfigProvider>
    </ColorsContext>
  );
}

export function useColors() {
  const context = useContext(ColorsContext);
  if (!context) throw new Error("useColors needs ColorsProvider");
  return context;
}
