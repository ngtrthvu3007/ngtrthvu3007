import { tokens } from "@/tw-fuse/theme";
import type { ColorId, Colors, Mode, Palette, ReadRule, ShadedId, Source } from "@/types/colors";
import { keysOf } from "@/utils/object";
import { toKebabCase } from "@/utils/text";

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
export const shadedIds = ["primary", "danger", "success", "warning"] as const;

export const modes: Mode[] = ["light", "dark"];
export const sourceModes: Record<Source, Mode[]> = { public: ["light"], admin: modes, original: modes };

// The same as --fuse-accent-soft in app/globals.css
const accentSoft = "#8b9bb0";

// The theme holds "border" as one colour, and "primary" as a group: primary.DEFAULT, primary.hover
function toColorPairs([name, value]: [string, string | Record<string, string>]) {
  if (typeof value === "string") return [[toKebabCase(name), value]];

  return Object.entries(value).map(([part, color]) => {
    const id = part === "DEFAULT" ? name : `${name}-${part}`;

    return [id, color];
  });
}

function readThemeColors(mode: Mode): Colors {
  const pairs = Object.entries(tokens[mode].color).flatMap(toColorPairs);

  return { ...Object.fromEntries(pairs), "accent-soft": accentSoft };
}

export const originalPalette: Palette = {
  light: readThemeColors("light"),
  dark: readThemeColors("dark"),
};

// WCAG AA
const least = { text: 4.5, edge: 3 };

const onPage: ColorId[] = ["background", "surface"];

// The colour of a filled button or tag, read on the page
function filledRule(id: ShadedId): ReadRule {
  return { on: ["background", "surface", `${id}-subtle`], least: least.text };
}

// The text on that button or tag
function filledTextRule(id: ShadedId): ReadRule {
  return { on: [id, `${id}-hover`, `${id}-active`], least: least.text };
}

// What each colour is read on, and the least contrast it needs there
export const readOn: Partial<Record<ColorId, ReadRule>> = {
  foreground: { on: ["background", "surface", "primary-subtle"], least: least.text },
  "muted-foreground": { on: onPage, least: least.text },
  input: { on: onPage, least: least.edge },
  ring: { on: onPage, least: least.edge },
  primary: filledRule("primary"),
  "primary-foreground": filledTextRule("primary"),
  danger: filledRule("danger"),
  "danger-foreground": filledTextRule("danger"),
  success: filledRule("success"),
  "success-foreground": filledTextRule("success"),
  warning: filledRule("warning"),
  "warning-foreground": filledTextRule("warning"),
};

export const textOn = { light: "#161616", dark: "#ffffff" };

// Percent: how much of the strong colour goes into each shade, and how much of the colour into the surface behind it
export const shadeShares = { hover: 25, active: 45 };

export const shadeMix = {
  light: { strong: "#000000", tint: 10 },
  dark: { strong: "#ffffff", tint: 15 },
} satisfies Record<Mode, { strong: string; tint: number }>;
