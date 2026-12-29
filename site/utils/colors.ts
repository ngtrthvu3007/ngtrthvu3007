import { FastColor } from "@ant-design/fast-color";
import {
  antdNames,
  colorIds,
  originalPalette,
  readOn,
  shadedIds,
  shadeMix,
  shadeShares,
  textOn,
} from "@/constants/colors";
import { patterns } from "@/constants/patterns";
import type { ColorId, Colors, Mode, Palette, PaletteChanges, ShadedId } from "@/types/colors";
import { toKebabCase } from "./text";

// Only these are saved and drawn, so an untouched palette leaves the generated theme as it is
function findChangedIds(palette: Palette, mode: Mode) {
  return colorIds.filter((id) => palette[mode][id] !== originalPalette[mode][id]);
}

function findChanges(palette: Palette, mode: Mode): Partial<Colors> {
  const ids = findChangedIds(palette, mode);
  const pairs = ids.map((id) => [id, palette[mode][id]]);

  return Object.fromEntries(pairs);
}

export function findColorChanges(palette: Palette): PaletteChanges {
  return {
    light: findChanges(palette, "light"),
    dark: findChanges(palette, "dark"),
  };
}

function applyChanges(mode: Mode, changes: Partial<Colors> = {}): Colors {
  const usable = Object.entries(changes).filter(([, color]) => patterns.hexColor.test(color));

  return { ...originalPalette[mode], ...Object.fromEntries(usable) };
}

export function applyColorChanges(changes: PaletteChanges = {}): Palette {
  return {
    light: applyChanges("light", changes.light),
    dark: applyChanges("dark", changes.dark),
  };
}

// One colour of ours fills several names of antd
function colorTokens(id: ColorId, color: string) {
  return antdNames[id].map((name) => [name, color]);
}

export function antdTokens(palette: Palette, mode: Mode): Record<string, string> {
  const ids = findChangedIds(palette, mode);
  const tokens = ids.flatMap((id) => colorTokens(id, palette[mode][id]));

  return Object.fromEntries(tokens);
}

function colorRules(id: ColorId, color: string) {
  const antdRules = antdNames[id].map((name) => `--ant-${toKebabCase(name)}:${color};`);

  return `--fuse-${id}:${color};${antdRules.join("")}`;
}

function modeCss(palette: Palette, mode: Mode, root: string) {
  const ids = findChangedIds(palette, mode);

  if (ids.length === 0) return "";

  const rules = ids.map((id) => colorRules(id, palette[mode][id]));

  return `${root},${root} .fuse{${rules.join("")}}`;
}

export function paletteCss(palette: Palette) {
  const light = modeCss(palette, "light", ':root:not([data-mode="dark"])');
  const dark = modeCss(palette, "dark", ':root[data-mode="dark"]');

  return light + dark;
}

// From the WCAG formula: the light of the room on the screen, which even black gives back
const roomLight = 0.05;

// From 1 (the same colour) to 21 (black on white)
export function contrast(one: string, other: string) {
  const lights = [one, other].map((color) => new FastColor(color).getLuminance() + roomLight);

  return Math.max(...lights) / Math.min(...lights);
}

export function hardestToRead(colors: Colors, id: ColorId) {
  const rule = readOn[id];

  if (!rule) return undefined;

  const contrastOn = (background: ColorId) => contrast(colors[id], colors[background]);

  const hardest = rule.on.reduce((worst, next) => (contrastOn(next) < contrastOn(worst) ? next : worst));
  const ratio = contrastOn(hardest);
  // 4.49 must not look like the 4.5 it misses
  const roundedDown = Math.floor(ratio * 10) / 10;

  return {
    on: hardest,
    shown: roundedDown.toFixed(1),
    least: rule.least,
    low: ratio < rule.least,
  };
}

function mix(color: string, other: string, percent: number) {
  const mixed = new FastColor(color).mix(other, percent);

  return mixed.toHexString();
}

function readableTextOn(color: string) {
  const lightContrast = contrast(textOn.light, color);
  const darkContrast = contrast(textOn.dark, color);

  return lightContrast > darkContrast ? textOn.light : textOn.dark;
}

function hasShades(id: ColorId): id is ShadedId {
  return shadedIds.some((shaded) => shaded === id);
}

// A new primary also fills in primary-hover, primary-active and so on. Each can still be changed afterwards.
export function withShades(id: ColorId, color: string, mode: Mode, surface: string): Partial<Colors> {
  if (!hasShades(id)) return { [id]: color };

  const { strong, tint } = shadeMix[mode];

  const shades: Partial<Colors> = {
    [id]: color,
    [`${id}-foreground`]: readableTextOn(color),
    [`${id}-hover`]: mix(color, strong, shadeShares.hover),
    [`${id}-active`]: mix(color, strong, shadeShares.active),
    [`${id}-subtle`]: mix(surface, color, tint),
  };

  if (id === "primary") {
    shades.ring = color;
  }

  return shades;
}
