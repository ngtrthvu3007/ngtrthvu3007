import type { Level, Side } from "@/types/layout";

// A list of links that wraps has to follow its column too
export const sideClass: Record<Side, string> = {
  left: "items-start",
  center: "items-start @xl:items-center @xl:text-center @xl:[&>*>*>ul]:justify-center",
  right: "items-start @xl:items-end @xl:text-end @xl:[&>*>*>ul]:justify-end",
};
export const levelClass: Record<Level, string> = {
  top: "items-start",
  center: "items-center",
  bottom: "items-end",
  baseline: "items-baseline",
};
