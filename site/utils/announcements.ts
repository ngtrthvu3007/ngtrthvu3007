import { messages } from "@/constants/messages";
import { site } from "@/constants/site";
import type { Announcement, ShownAnnouncement } from "@/types/announcement";
import type { Release } from "@/types/project";
import { indexById } from "./items";
import { fillText } from "./text";

const { announcements: text } = messages;

export function releaseAddress({ project, version }: Release) {
  return `${site.github}/${project}/releases/tag/${encodeURIComponent(version)}`;
}

// The releases with what was changed about them, and the ones written by hand. The pinned ones first, then the newest.
export function listAnnouncements(releases: Release[], saved: Announcement[]): ShownAnnouncement[] {
  const changes = indexById(saved);

  const fromReleases = releases.map((release): ShownAnnouncement => {
    const { project, version, date } = release;
    const id = `${project}/${version}`;
    const change = changes.get(id);
    const original = fillText(text.released, { project, version });

    return {
      id,
      text: change?.text ?? original,
      original,
      href: releaseAddress(release),
      date,
      pinned: change?.pinned,
      hidden: change?.hidden,
    };
  });

  // Only the ones written by hand have a date of their own
  const written = saved.filter((item): item is ShownAnnouncement => item.date !== undefined);

  return fromReleases
    .concat(written)
    .sort((first, second) => Number(!first.pinned) - Number(!second.pinned) || second.date.localeCompare(first.date));
}
