import { messages } from "@/constants/messages";
import type { Presence } from "@/types/activity";
import { fillText } from "./text";

const minuteMs = 60 * 1000;
const activeMinutes = 60;
const hoursInDay = 24;
// One late night must not count as a habit
const quietShare = 0.01;
const shortestNight = 5;
// Fewer say nothing about somebody's habits
const fewestEvents = 50;

const vietnamHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  hourCycle: "h23",
});

const hourOf = (time: number) => Number(vietnamHour.format(time));

// The longest part of the day in which next to nothing ever happens
export function findNight(times: number[]): number[] {
  if (times.length < fewestEvents) return [];

  const hours = times.map(hourOf);
  const isQuiet = Array.from({ length: hoursInDay }, (_, hour) => {
    const count = hours.filter((found) => found === hour).length;

    return count <= times.length * quietShare;
  });

  const nights = isQuiet.map((_, start) => {
    const following = Array.from({ length: hoursInDay }, (_, step) => (start + step) % hoursInDay);
    const end = following.findIndex((hour) => !isQuiet[hour]);

    return end < 0 ? [] : following.slice(0, end);
  });

  const longest = nights.reduce((best, night) => (night.length > best.length ? night : best), []);

  return longest.length < shortestNight ? [] : longest;
}

// From the times of what was done on GitHub, in ms
export function findPresence(times: number[], now: number): Presence | undefined {
  if (!times.length) return undefined;

  const minutes = Math.max(0, Math.floor((now - Math.max(...times)) / minuteMs));

  if (minutes < activeMinutes) return { state: "active", minutes };

  const isNight = findNight(times).includes(hourOf(now));

  return { state: isNight ? "asleep" : "away", minutes };
}

const ago = new Intl.RelativeTimeFormat(messages.locale.lang, { style: "narrow" });

export function presenceLabel({ state, minutes }: Presence) {
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / hoursInDay);
  const time = days ? ago.format(-days, "day") : hours ? ago.format(-hours, "hour") : ago.format(-minutes, "minute");

  return fillText(messages.presence[state], { time });
}
