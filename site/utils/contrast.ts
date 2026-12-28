import type { Rgb } from "@/types/colors";

const channelAt = (hex: string, start: number) => Number.parseInt(hex.slice(start, start + 2), 16);

export const channels = (hex: string): Rgb => [channelAt(hex, 1), channelAt(hex, 3), channelAt(hex, 5)];

const linear = (channel: number) => {
  const share = channel / 255;
  return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};

export const luminance = (hex: string) => {
  const [red, green, blue] = channels(hex);
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
};

// The WCAG ratio, from 1 (the same colour) to 21 (black on white)
export const contrast = (one: string, other: string) => {
  const both = [luminance(one), luminance(other)];
  return (Math.max(...both) + 0.05) / (Math.min(...both) + 0.05);
};
