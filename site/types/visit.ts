export type Device = "phone" | "computer";

// What the browser sends each time a page is left or covered
export type Visit = {
  page: string;
  // The page of this site or the other site it was reached from. Missing after a reload or the Back button.
  from?: string;
  // Seconds on this page until now, and what was sent before. Nothing was sent before the first time.
  stayed: number;
  before?: number;
  clicks: string[];
  device: Device;
  timeZone: string;
};

// The totals of a day, by names like "view /projects/" or "stay /projects/ 35", the views of 35 seconds
export type Counts = Record<string, number>;
export type DayCounts = { day: string; counts: Counts };

export type PageStat = { page: string; views: number; average: number; longest: number; shortest: number };
export type MoveStat = { from: string; to: string; clicked: boolean; count: number };
export type NameStat = { name: string; count: number };
export type VisitReport = {
  visits: number;
  views: number;
  // Seconds of a whole visit
  average: number;
  pages: PageStat[];
  moves: MoveStat[];
  // The other sites that people came from
  sources: NameStat[];
  countries: NameStat[];
  devices: NameStat[];
};
