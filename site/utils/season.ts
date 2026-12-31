import { seasons } from "@/constants/seasons";
import type { Season, SeasonChoice } from "@/types/season";

function isBetween(day: string, from: string, to: string) {
  const isAfterStart = day >= from;
  const isBeforeEnd = day <= to;

  return from <= to ? isAfterStart && isBeforeEnd : isAfterStart || isBeforeEnd;
}

// The day is written as 2026-12-31
export function findSeason(day: string, choice: SeasonChoice): Season | undefined {
  if (choice === "off") return undefined;

  if (choice !== "auto") return choice;

  const monthDay = day.slice("2026-".length);
  const season = seasons.find(({ from, to }) => isBetween(monthDay, from, to));

  return season?.id ?? "everyday";
}
