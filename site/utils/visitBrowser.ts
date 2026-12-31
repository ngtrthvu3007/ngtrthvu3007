import { clickNames, direct } from "@/constants/visits";
import type { Device } from "@/types/visit";
import { nameLink, withoutWww } from "./visit";

const ownBrowserKey = "own-browser";
const robots = /bot|crawl|spider|headless|lighthouse|preview/i;

// The clicks since the last time something was sent
const clicks: string[] = [];

export function countClick(name: string) {
  clicks.push(name);
}

export function takeClicks() {
  return clicks.splice(0);
}

// A browser that blocks storage throws here, also when it only reads
export function markOwnBrowser() {
  try {
    localStorage.setItem(ownBrowserKey, "1");
  } catch {}
}

function isOwnBrowser() {
  try {
    return localStorage.getItem(ownBrowserKey) !== null;
  } catch {
    return false;
  }
}

export function isCounted() {
  return !navigator.webdriver && !robots.test(navigator.userAgent) && !isOwnBrowser();
}

export function findDevice(): Device {
  return matchMedia("(pointer: coarse)").matches ? "phone" : "computer";
}

// Nothing after a reload or the Back button: that is no new visit, and no move
export function findSource() {
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];

  if (navigation?.type !== "navigate") return undefined;
  if (!document.referrer) return direct;

  const { host, hostname, pathname } = new URL(document.referrer);

  return host === location.host ? pathname : withoutWww(hostname);
}

export function nameClick(target: EventTarget | null) {
  if (!(target instanceof Element)) return undefined;
  if (target.closest(".ant-typography-copy")) return clickNames.copy;

  const link = target.closest<HTMLAnchorElement>("a[href]");

  return link ? nameLink(new URL(link.href), location.host) : undefined;
}
