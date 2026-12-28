import {
  antdNames,
  colorIds,
  lightFrom,
  modes,
  originalPalette,
  readOn,
  shadeMix,
  shadeShares,
  textOn,
} from "@/constants/colors";
import { patterns } from "@/constants/patterns";
import type { ColorId, Colors, Mode, Palette, PaletteChanges } from "@/types/colors";
import { channels, contrast, luminance } from "./contrast";
import { recordOf } from "./object";
import { kebab } from "./text";

const mix = (hex: string, other: string, share: number) => {
  const [from, to] = [channels(hex), channels(other)];
  const mixed = ([0, 1, 2] as const).map((index) => Math.round(from[index] + (to[index] - from[index]) * share));
  return `#${mixed.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
};

const isLight = (hex: string) => luminance(hex) > lightFrom;

// A new primary, danger, success or warning also fills in its own shades. Each of them can still be changed afterwards.
export const withShades = (id: ColorId, color: string, mode: Mode, surface: string): Partial<Colors> => {
  if (id !== "primary" && id !== "danger" && id !== "success" && id !== "warning") return { [id]: color };
  const { strong, tint } = shadeMix[mode];
  return {
    [id]: color,
    ...(id === "primary" && { ring: color }),
    [`${id}-foreground`]: isLight(color) ? textOn.light : textOn.dark,
    [`${id}-hover`]: mix(color, strong, shadeShares.hover),
    [`${id}-active`]: mix(color, strong, shadeShares.active),
    [`${id}-subtle`]: mix(surface, color, tint),
  };
};

// The place where a colour is hardest to read. Nothing for colours that nobody reads.
export const hardestToRead = (colors: Colors, id: ColorId) => {
  const rule = readOn[id];
  if (!rule) return undefined;
  const [worst] = rule.on
    .map((on) => ({ on, ratio: contrast(colors[id], colors[on]) }))
    .toSorted((one, other) => one.ratio - other.ratio);
  if (!worst) return undefined;
  // Rounded down: 4.49 must not look like the 4.5 it misses
  const shown = (Math.floor(worst.ratio * 10) / 10).toFixed(1);
  return { on: worst.on, shown, least: rule.least, low: worst.ratio < rule.least };
};

// Only the changed colours, so an untouched palette leaves the generated theme exactly as it is
const changedIds = (palette: Palette, mode: Mode) =>
  colorIds.filter((id) => palette[mode][id] !== originalPalette[mode][id]);

export const changesOf = (palette: Palette): PaletteChanges =>
  recordOf(modes, (mode) => recordOf(changedIds(palette, mode), (id) => palette[mode][id]));

export const withChanges = (changes: PaletteChanges = {}): Palette =>
  recordOf(modes, (mode) =>
    recordOf(colorIds, (id) => {
      const color = changes[mode]?.[id];
      return color && patterns.hexColor.test(color) ? color : originalPalette[mode][id];
    }),
  );

export const antdTokens = (palette: Palette, mode: Mode) =>
  Object.fromEntries(changedIds(palette, mode).flatMap((id) => antdNames[id].map((name) => [name, palette[mode][id]])));

const cssNames = (id: ColorId) => [`--fuse-${id}`, ...antdNames[id].map((name) => `--ant-${kebab(name)}`)];

const cssRules = (palette: Palette, mode: Mode) =>
  changedIds(palette, mode)
    .flatMap((id) => cssNames(id).map((name) => `${name}:${palette[mode][id]};`))
    .join("");

const cssRoots = { light: ':root:not([data-mode="dark"])', dark: ':root[data-mode="dark"]' };

const modeCss = (palette: Palette, mode: Mode) => {
  const rules = cssRules(palette, mode);
  const root = cssRoots[mode];
  return rules && `${root},${root} .fuse{${rules}}`;
};

export const paletteCss = (palette: Palette) => modes.map((mode) => modeCss(palette, mode)).join("");
