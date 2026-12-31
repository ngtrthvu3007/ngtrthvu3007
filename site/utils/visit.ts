import { patterns } from "@/constants/patterns";
import { site } from "@/constants/site";
import { clickNames, longestView, mostClicks, mostNames } from "@/constants/visits";
import type { Counts, Device, NameStat, Visit, VisitReport } from "@/types/visit";
import { isRecord, isText } from "./check";

const files = [site.cv, site.feed];

function isPage(name: string) {
  return name.startsWith("/");
}

export function withoutWww(host: string) {
  return host.replace(/^www\./, "");
}

// The name a click on a link is counted under. A link to another page of the site has none: it is counted as a move.
export function nameLink({ protocol, host, hostname, pathname }: URL, ownHost: string) {
  if (protocol === "mailto:") return clickNames.email;
  if (protocol === "tel:") return clickNames.phone;
  if (host !== ownHost) return withoutWww(hostname) + pathname.replace(/\/$/, "");

  return files.find((file) => file === pathname);
}

function isSource(value: unknown): value is string | undefined {
  if (value === undefined) return true;

  return isText(value) && (patterns.sitePath.test(value) || patterns.siteName.test(value));
}

function isClickList(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length > mostClicks) return false;

  return value.every((name) => isText(name) && patterns.clickName.test(name));
}

function isStay(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= longestView;
}

function isDevice(value: unknown): value is Device {
  return value === "phone" || value === "computer";
}

// Everybody can send something here, so only the known fields are taken
export function readVisit(input: unknown): Visit | null {
  if (!isRecord(input)) return null;

  const { page, from, stayed, before, clicks, device, timeZone } = input;

  if (!isText(page) || !patterns.sitePath.test(page) || !isSource(from)) return null;
  if (!isStay(stayed) || !(before === undefined || isStay(before))) return null;
  if (!isClickList(clicks) || !isDevice(device) || !isText(timeZone)) return null;

  return { page, from, stayed, before, clicks, device, timeZone };
}

function addOne(counts: Counts, name: string) {
  const old = counts[name];
  const isFull = old === undefined && Object.keys(counts).length >= mostNames;

  if (!isFull) counts[name] = (old ?? 0) + 1;
}

// Somebody who comes back to the tab stays longer, so the view moves to its new length.
// After midnight the first part is in the file of the day before, and the rest is left out.
function moveStay(counts: Counts, page: string, before: number, stayed: number) {
  const name = `stay ${page} ${before}`;
  const old = counts[name];

  if (old === undefined) return;

  if (old > 1) {
    counts[name] = old - 1;
  } else {
    delete counts[name];
  }

  addOne(counts, `stay ${page} ${stayed}`);
}

export function countVisit(old: Counts, visit: Visit, country: string) {
  const { page, from, stayed, before, clicks, device } = visit;
  const counts = { ...old };

  if (from !== undefined && !isPage(from)) {
    addOne(counts, "visit");
    addOne(counts, `country ${country}`);
    addOne(counts, `device ${device}`);
  }

  if (from !== undefined) addOne(counts, `move ${from} ${page}`);

  if (before === undefined) {
    addOne(counts, `view ${page}`);
    addOne(counts, `stay ${page} ${stayed}`);
  } else {
    moveStay(counts, page, before, stayed);
  }

  for (const name of clicks) {
    addOne(counts, `click ${page} ${name}`);
  }

  return counts;
}

// The server cannot stop somebody from sending a made-up page, but the admin does not show it
export function keepKnownPages(counts: Counts, pages: string[]): Counts {
  const isKnown = ([name]: [string, number]) => {
    const [kind, first = "", second = ""] = name.split(" ");
    const places = kind === "click" ? [first] : [first, second];

    return places.filter(isPage).every((place) => pages.includes(place));
  };

  return Object.fromEntries(Object.entries(counts).filter(isKnown));
}

// Only what happened on one page, or on the way to it and from it
export function keepPage(counts: Counts, page: string): Counts {
  const isAbout = ([name]: [string, number]) => name.split(" ").slice(1).includes(page);

  return Object.fromEntries(Object.entries(counts).filter(isAbout));
}

export function sumCounts(days: Counts[]) {
  const total: Counts = {};

  for (const [name, amount] of days.flatMap((counts) => Object.entries(counts))) {
    total[name] = (total[name] ?? 0) + amount;
  }

  return total;
}

function mostFirst<Row extends { count: number }>(rows: Row[]) {
  return rows.toSorted((first, second) => second.count - first.count);
}

function sumSeconds(stays: { seconds: number; count: number }[]) {
  return stays.reduce((total, { seconds, count }) => total + seconds * count, 0);
}

export function makeReport(counts: Counts): VisitReport {
  const entries = Object.entries(counts).map(([name, count]) => {
    const [kind, first = "", second = ""] = name.split(" ");

    return { kind, first, second, count };
  });
  const find = (wanted: string) => mostFirst(entries.filter(({ kind }) => kind === wanted));
  const list = (wanted: string): NameStat[] => find(wanted).map(({ first, count }) => ({ name: first, count }));
  const sum = (wanted: string) => find(wanted).reduce((total, { count }) => total + count, 0);

  const stays = find("stay").map(({ first, second, count }) => ({ page: first, seconds: Number(second), count }));
  const pages = list("view").map(({ name, count }) => {
    const ofPage = stays.filter(({ page }) => page === name);
    const lengths = ofPage.map(({ seconds }) => seconds);

    return {
      page: name,
      views: count,
      average: sumSeconds(ofPage) / count,
      longest: Math.max(0, ...lengths),
      shortest: lengths.length ? Math.min(...lengths) : 0,
    };
  });

  const steps = [find("move"), find("click")].flat();
  const moves = steps.map(({ kind, first, second, count }) => ({
    from: first,
    to: second,
    clicked: kind === "click",
    count,
  }));

  const fromOutside = moves.filter(({ from, clicked }) => !clicked && !isPage(from));
  const visitsFrom = sumCounts(fromOutside.map(({ from, count }) => ({ [from]: count })));
  const sources = Object.entries(visitsFrom).map(([name, count]) => ({ name, count }));

  const visits = sum("visit");

  return {
    visits,
    views: sum("view"),
    average: visits ? sumSeconds(stays) / visits : 0,
    pages,
    moves: mostFirst(moves),
    sources: mostFirst(sources),
    countries: list("country"),
    devices: list("device"),
  };
}
