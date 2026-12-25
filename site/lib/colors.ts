import { patterns } from "@/constants/patterns";
import { tokens } from "@/tw-fuse/theme";

export type Mode = "light" | "dark";
export type Area = "public" | "admin";

// Every colour token: its name is its --fuse-* variable, the list holds the antd tokens that carry the same colour
const antdNames = {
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

export type ColorId = keyof typeof antdNames;
export type Colors = Record<ColorId, string>;
export type Palette = Record<Mode, Colors>;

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
export const colorIds = Object.keys(antdNames) as ColorId[];
export const modes: Mode[] = ["light", "dark"];
export const areaModes: Record<Area, Mode[]> = { public: ["light"], admin: modes };

const kebab = (name: string) => name.replace(patterns.capital, (letter) => `-${letter.toLowerCase()}`);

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

const channels = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
const mix = (hex: string, other: string, share: number) => {
  const target = channels(other);
  const mixed = channels(hex).map((part, index) => Math.round(part + (target[index] - part) * share));
  return `#${mixed.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
};
// The point where black text and white text have the same contrast
const isLight = (hex: string) => {
  const [red, green, blue] = channels(hex)
    .map((part) => part / 255)
    .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.179;
};

// A new primary, danger, success or warning also fills in its own shades. Each of them can still be changed afterwards.
export const withShades = (id: ColorId, color: string, mode: Mode, surface: string): Partial<Colors> => {
  if (id !== "primary" && id !== "danger" && id !== "success" && id !== "warning") return { [id]: color };
  const [strong, tint] = mode === "light" ? ["#000000", 0.1] : (["#ffffff", 0.15] as const);
  return {
    [id]: color,
    ...(id === "primary" && { ring: color }),
    [`${id}-foreground`]: isLight(color) ? "#161616" : "#ffffff",
    [`${id}-hover`]: mix(color, strong, 0.25),
    [`${id}-active`]: mix(color, strong, 0.45),
    [`${id}-subtle`]: mix(surface, color, tint),
  };
};

// Only the changed colours, so an untouched palette leaves the generated theme exactly as it is
const changed = (palette: Palette, mode: Mode) =>
  colorIds.filter((id) => palette[mode][id] !== originalPalette[mode][id]);

export const antdTokens = (palette: Palette, mode: Mode) =>
  Object.fromEntries(changed(palette, mode).flatMap((id) => antdNames[id].map((name) => [name, palette[mode][id]])));

export const paletteCss = (palette: Palette) =>
  modes
    .map((mode) => {
      const rules = changed(palette, mode)
        .flatMap((id) =>
          [`--fuse-${id}`, ...antdNames[id].map((name) => `--ant-${kebab(name)}`)].map(
            (name) => `${name}:${palette[mode][id]};`,
          ),
        )
        .join("");
      const root = mode === "dark" ? ':root[data-mode="dark"]' : ':root:not([data-mode="dark"])';
      return rules && `${root},${root} .fuse{${rules}}`;
    })
    .join("");
