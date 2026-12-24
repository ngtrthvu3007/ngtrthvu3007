import { knownReleases, type Release } from "./content";
import { readProjects } from "./projects";

type GithubRelease = { tag_name: string; published_at: string | null; prerelease: boolean };

export async function getProjectReleases(project: string, count: number): Promise<Release[]> {
  const known = knownReleases.filter((release) => release.project === project);
  try {
    const response = await fetch(
      `https://api.github.com/repos/ngtrthvu3007/${project}/releases?per_page=${Math.max(count, 1)}`,
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return known;
    const found: GithubRelease[] = await response.json();
    const releases = found.flatMap(({ tag_name, published_at, prerelease }) =>
      published_at ? [{ project, version: tag_name, date: published_at, prerelease }] : [],
    );
    return releases.length ? releases : known;
  } catch {
    return known;
  }
}

export async function getReleases(count: number) {
  const projects = await readProjects();
  const lists = await Promise.all(
    projects.filter((project) => !project.stage).map((project) => getProjectReleases(project.name, count)),
  );
  return lists.flat().sort((first, second) => second.date.localeCompare(first.date));
}
