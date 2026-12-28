import { tokens } from "@/tw-fuse/theme";
import type { ColorId, Colors, Mode, Palette, ReadRule, Source } from "@/types/colors";
import { keysOf } from "@/utils/object";
import { kebab } from "@/utils/text";

// Every colour token: its name is its --fuse-* variable, the list holds the antd tokens that carry the same colour
export const antdNames = {
  background: ["colorBgLayout"],
  surface: ["colorBgContainer", "colorBgElevated", "colorBorderBg"],
  muted: ["colorBgContainerDisabled", "controlItemBgActiveDisabled"],
  foreground: ["colorText", "colorTextHeading", "colorIconHover"],
  "muted-foreground": [
    "colorTextSecondary",
    "colorTextTertiary",
    "colorTextPlaceholder",
    "colorTextDescription",
    "colorTextLabel",
    "colorIcon",
  ],
  "disabled-foreground": ["colorTextDisabled"],
  border: ["colorSplit", "colorBorderSecondary", "colorBorderDisabled"],
  input: ["colorBorder"],
  ring: ["colorPrimaryBorder"],
  primary: ["colorPrimary", "colorPrimaryText", "colorInfo", "colorLink"],
  "primary-foreground": ["colorTextLightSolid"],
  "primary-hover": [
    "colorPrimaryHover",
    "colorPrimaryTextHover",
    "colorInfoHover",
    "colorInfoBorderHover",
    "colorLinkHover",
  ],
  "primary-active": ["colorPrimaryActive", "colorPrimaryTextActive", "colorInfoActive", "colorLinkActive"],
  "primary-subtle": [
    "colorPrimaryBg",
    "colorPrimaryBgHover",
    "colorInfoBg",
    "colorInfoBgHover",
    "controlItemBgActive",
    "controlItemBgActiveHover",
  ],
  danger: ["colorError", "colorErrorText", "colorErrorAffix", "colorHighlight"],
  "danger-foreground": [],
  "danger-hover": ["colorErrorHover", "colorErrorBorderHover"],
  "danger-active": ["colorErrorActive"],
  "danger-subtle": ["colorErrorBg", "colorErrorBgHover", "colorErrorBgFilledHover", "colorErrorBgActive"],
  success: ["colorSuccess", "colorSuccessText"],
  "success-foreground": [],
  "success-hover": ["colorSuccessHover", "colorSuccessBorderHover"],
  "success-active": ["colorSuccessActive"],
  "success-subtle": ["colorSuccessBg", "colorSuccessBgHover"],
  warning: ["colorWarning", "colorWarningText", "colorWarningAffix"],
  "warning-foreground": [],
  "warning-hover": ["colorWarningHover", "colorWarningBorderHover"],
  "warning-active": ["colorWarningActive"],
  "warning-subtle": ["colorWarningBg", "colorWarningBgHover"],
  "accent-soft": [],
};

export const colorGroups = {
  page: ["background", "surface", "muted"],
  text: ["foreground", "muted-foreground", "disabled-foreground"],
  lines: ["border", "input", "ring"],
  primary: ["primary", "primary-foreground", "primary-hover", "primary-active", "primary-subtle"],
  danger: ["danger", "danger-foreground", "danger-hover", "danger-active", "danger-subtle"],
  success: ["success", "success-foreground", "success-hover", "success-active", "success-subtle"],
  warning: ["warning", "warning-foreground", "warning-hover", "warning-active", "warning-subtle"],
  accent: ["accent-soft"],
} satisfies Record<string, ColorId[]>;
export const colorIds = keysOf(antdNames);
export const modes: Mode[] = ["light", "dark"];
export const sourceModes: Record<Source, Mode[]> = { public: ["light"], admin: modes, original: modes };

const original = (mode: Mode) =>
  ({
    ...Object.fromEntries(
      Object.entries(tokens[mode].color).flatMap(([name, value]) =>
        typeof value === "string"
          ? [[kebab(name), value]]
          : Object.entries(value).map(([part, color]) => [part === "DEFAULT" ? name : `${name}-${part}`, color]),
      ),
    ),
    "accent-soft": "#8b9bb0", // --fuse-accent-soft in app/globals.css
  }) as Colors;
export const originalPalette: Palette = { light: original("light"), dark: original("dark") };

// A filled button or tag: its colour is read on the page, its text on the colour
const filledRules = (id: "primary" | "danger" | "success" | "warning"): Partial<Record<ColorId, ReadRule>> => {
  const colour: ReadRule = { on: ["background", "surface", `${id}-subtle`], least: 4.5 };
  const text: ReadRule = { on: [id, `${id}-hover`, `${id}-active`], least: 4.5 };
  return { [id]: colour, [`${id}-foreground`]: text };
};
// What each colour is read on, and the least contrast it needs there: 4.5 for text, 3 for edges
export const readOn: Partial<Record<ColorId, ReadRule>> = {
  foreground: { on: ["background", "surface", "primary-subtle"], least: 4.5 },
  "muted-foreground": { on: ["background", "surface"], least: 4.5 },
  input: { on: ["background", "surface"], least: 3 },
  ring: { on: ["background", "surface"], least: 3 },
  ...filledRules("primary"),
  ...filledRules("danger"),
  ...filledRules("success"),
  ...filledRules("warning"),
};

// The point where black text and white text have the same contrast
export const lightFrom = 0.179;
export const textOn = { light: "#161616", dark: "#ffffff" };
// How much of the strong colour goes into each shade, and how much of the colour goes into the surface behind it
export const shadeShares = { hover: 0.25, active: 0.45 };
export const shadeMix = {
  light: { strong: "#000000", tint: 0.1 },
  dark: { strong: "#ffffff", tint: 0.15 },
} satisfies Record<Mode, { strong: string; tint: number }>;
