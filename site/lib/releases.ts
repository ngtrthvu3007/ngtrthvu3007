import { knownReleases } from "@/constants/content";
import type { GithubRelease, Project, Release } from "@/types/project";
import { hasReleases } from "@/utils/project";

const api = "https://api.github.com/repos/ngtrthvu3007";
const secondsToKeep = 3600;
const longestWait = 5000;

function toRelease(project: string, { tag_name, published_at, prerelease }: GithubRelease) {
  // A draft of a release has no date
  if (!published_at) return undefined;

  return { project, version: tag_name, date: published_at, prerelease };
}

async function fetchReleases(project: string, count: number): Promise<Release[]> {
  const response = await fetch(`${api}/${project}/releases?per_page=${Math.max(count, 1)}`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: secondsToKeep },
    signal: AbortSignal.timeout(longestWait),
  });

  if (!response.ok) return [];

  const found: GithubRelease[] = await response.json();

  return found.map((release) => toRelease(project, release)).filter((release) => release !== undefined);
}

export async function getProjectReleases(project: string, count: number): Promise<Release[]> {
  const known = knownReleases.filter((release) => release.project === project);
  const releases = await fetchReleases(project, count).catch(() => []);

  return releases.length ? releases : known;
}

export async function getReleases(projects: Project[], count: number) {
  const released = projects.filter(hasReleases);
  const lists = await Promise.all(released.map(({ name }) => getProjectReleases(name, count)));

  return lists.flat().sort((first, second) => second.date.localeCompare(first.date));
}
