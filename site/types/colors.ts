import type { antdNames } from "@/constants/colors";

export type Mode = "light" | "dark";
export type Area = "public" | "admin";
export type Source = Area | "original";

export type ColorId = keyof typeof antdNames;
export type Colors = Record<ColorId, string>;
export type Rgb = [red: number, green: number, blue: number];
export type ReadRule = { on: ColorId[]; least: number };
export type Palette = Record<Mode, Colors>;

// Saved as changes only, so a new generated theme still reaches every colour that nobody touched
export type PaletteChanges = Partial<Record<Mode, Partial<Colors>>>;
