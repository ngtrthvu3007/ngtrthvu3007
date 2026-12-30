// One written by hand has a text and a date. For a release this is only what was changed about it, and the id is its
// project and version.
export type Announcement = {
  id: string;
  text?: string;
  href?: string;
  date?: string;
  pinned?: boolean;
  hidden?: boolean;
};
// The original is what a release says when nothing is written for it
export type ShownAnnouncement = Announcement & { text: string; date: string; original?: string };
