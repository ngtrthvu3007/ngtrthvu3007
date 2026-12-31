import "server-only";
import type { Work } from "@/types/activity";
import { findPresence } from "@/utils/presence";

const api = "https://api.github.com";
const user = "ngtrthvu3007";
// GitHub gives the last 300 public events of an account, on three pages
const eventPages = [1, 2, 3];
// It answers 60 questions an hour without a key
const eventSeconds = 600;
const workSeconds = 3600;
const longestWait = 5000;

type Found<Item> = { items: Item[] };
type FoundCommit = {
  html_url: string;
  commit: { message: string };
  repository: { name: string };
};
type FoundPull = { html_url: string; title: string; repository_url: string };

async function ask<Answer>(path: string, secondsToKeep: number): Promise<Answer | undefined> {
  try {
    const response = await fetch(api + path, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: secondsToKeep },
      signal: AbortSignal.timeout(longestWait),
    });

    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}

export async function getPresence() {
  const lists = await Promise.all(
    eventPages.map((page) =>
      ask<{ created_at: string }[]>(`/users/${user}/events/public?per_page=100&page=${page}`, eventSeconds),
    ),
  );
  const times = lists.flatMap((events) => events ?? []).map(({ created_at }) => Date.parse(created_at));

  return findPresence(times, Date.now());
}

// The newest ones in the public repositories of the owner. Asked without a key, so nothing private can come back.
export async function getWork(): Promise<Work[]> {
  const mine = `author:${user}+user:${user}`;
  const [commits, pulls] = await Promise.all([
    ask<Found<FoundCommit>>(`/search/commits?q=${mine}&sort=author-date&per_page=5`, workSeconds),
    ask<Found<FoundPull>>(`/search/issues?q=${mine}+type:pr&sort=created&per_page=5`, workSeconds),
  ]);

  const commitWork = (commits?.items ?? []).map(({ commit, repository, html_url }): Work => {
    const [title = ""] = commit.message.split("\n");

    return { kind: "commit", repo: repository.name, text: title.trim(), url: html_url };
  });
  const pullWork = (pulls?.items ?? []).map(({ title, repository_url, html_url }): Work => {
    const repo = repository_url.split("/").at(-1) ?? "";

    return { kind: "pull", repo, text: title.trim(), url: html_url };
  });

  // In turn: a commit, a pull request, a commit
  return [0, 1, 2, 3, 4].flatMap((index) => [commitWork[index] ?? [], pullWork[index] ?? []].flat());
}
