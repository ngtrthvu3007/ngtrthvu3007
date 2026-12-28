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

  const token = antdTokens(sources.admin, resolvedMode);

  return (
    <ColorsContext
      value={{
        draft,
        sources,
        setColor: (mode, id, color) =>
          setDraft((old) => ({ ...old, [mode]: { ...old[mode], ...withShades(id, color, mode, old[mode].surface) } })),
        apply: (area) => setSources((old) => ({ ...old, [area]: draft })),
        // The public site has no dark colours, so starting from it leaves the dark ones of the draft alone
        startFrom: (source) =>
          setDraft((old) => ({
            ...old,
            ...Object.fromEntries(sourceModes[source].map((mode) => [mode, sources[source][mode]])),
          })),
      }}>
      <style>{paletteCss(sources.admin)}</style>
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
