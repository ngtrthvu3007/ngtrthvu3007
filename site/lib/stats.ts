import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { statsDays } from "@/constants/visits";
import type { Counts, DayCounts, Visit } from "@/types/visit";
import { countryOf } from "@/utils/country";
import { withoutHidden } from "@/utils/items";
import { dayOf } from "@/utils/note";
import { notePath, pagePath, projectPath } from "@/utils/page";
import { countVisit, keepKnownPages } from "@/utils/visit";
import { readNotes } from "./notes";
import { bucket } from "./s3";
import { isConflict } from "./saveProblem";
import { getSiteData, readJson, writeJson } from "./siteStore";

const mostTries = 6;
const longestWait = 150;
const dayLength = 24 * 60 * 60 * 1000;

function dayKey(day: string) {
  return `content/stats/${day}.json`;
}

function parseCounts(json?: string): Counts {
  return json ? JSON.parse(json) : {};
}

// ponytail: one file for a day, so visitors write one after the other. Past about one visit in a second, use DynamoDB.
export async function saveVisit(visit: Visit) {
  if (!bucket) return;

  const key = dayKey(dayOf(new Date()));
  const country = countryOf(visit.timeZone);

  for (let tries = 1; tries <= mostTries; tries++) {
    const file = await readJson(key);
    const counts = countVisit(parseCounts(file?.json), visit, country);

    try {
      await writeJson(key, JSON.stringify(counts), file?.etag);
      return;
    } catch (error) {
      if (!isConflict(error)) throw error;
    }

    // Somebody else was counted in between
    await wait(Math.random() * longestWait * tries);
  }

  console.warn("A visit was not counted: too many at once");
}

async function listPages() {
  const [{ pages, projects }, notes] = await Promise.all([getSiteData(), readNotes()]);

  const paths = [
    withoutHidden(pages).map(({ id }) => pagePath(id)),
    withoutHidden(projects).map(({ name }) => projectPath(name)),
    notes.map(({ slug }) => notePath(slug)),
  ];

  return paths.flat();
}

function listDays() {
  const now = Date.now();

  return Array.from({ length: statsDays }, (_, ago) => dayOf(new Date(now - ago * dayLength)));
}

// The last days, today first
export async function readStats(): Promise<DayCounts[]> {
  const known = await listPages();

  const readDay = async (day: string): Promise<DayCounts> => {
    const file = await readJson(dayKey(day));

    return { day, counts: keepKnownPages(parseCounts(file?.json), known) };
  };

  return Promise.all(listDays().map(readDay));
}
