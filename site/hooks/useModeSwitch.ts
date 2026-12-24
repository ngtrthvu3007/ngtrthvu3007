import { useTheme } from "tw-fuse/react";
import { adminMessages } from "@/lib/adminMessages";

const { nav } = adminMessages;

export function useModeSwitch() {
  const { resolvedMode, setMode } = useTheme();
  const dark = resolvedMode === "dark";
  return { dark, label: dark ? nav.light : nav.dark, toggle: () => setMode(dark ? "light" : "dark") };
}
