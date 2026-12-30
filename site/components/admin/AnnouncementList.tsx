"use client";
import { adminMessages } from "@/constants/adminMessages";
import type { Announcement, ShownAnnouncement } from "@/types/announcement";
import type { Field, Item, ItemsUpdate } from "@/types/item";
import type { Release } from "@/types/project";
import { listAnnouncements } from "@/utils/announcements";
import { itemValues } from "@/utils/items";
import { dayOf, today } from "@/utils/note";
import { AdminScreen } from "./AdminScreen";
import { useDraft } from "./DraftProvider";
import { ItemEditor } from "./ItemList";
import { useNotes } from "./NotesProvider";

const { announcements: text, list, notes } = adminMessages;

function makeFields({ text: title, original, href, date, pinned = false }: Partial<ShownAnnouncement>): Field[] {
  const pinnedField: Field = { name: "pinned", label: text.pinned, value: pinned, toggle: true };

  if (original) {
    const changed = title === original ? "" : title;

    return [
      { name: "title", label: list.text, value: changed, placeholder: original, hint: text.releaseHint },
      pinnedField,
    ];
  }

  return [
    { name: "title", label: list.text, value: title, required: true },
    { name: "href", label: text.link, value: href, link: true, hint: text.linkHint },
    { name: "date", label: text.date, value: date, day: true, required: true },
    pinnedField,
  ];
}

function announcementToItem(announcement: ShownAnnouncement): Item {
  const { id, text: label, original, date, pinned, hidden } = announcement;
  const details = [dayOf(new Date(date)), original ? text.fromGithub : text.own];

  return {
    id,
    label,
    hidden,
    detail: (pinned ? details.concat(notes.pinnedShort) : details).join(" · "),
    kept: Boolean(original),
    fields: makeFields(announcement),
  };
}

// What is not set is left out, so that a change that was taken back is no change
function itemToAnnouncement({ id, hidden, kept, fields }: Item): Announcement {
  const { title, href, date, pinned } = itemValues(fields);
  const announcement: Announcement = {
    id,
    text: String(title ?? "").trim() || undefined,
    pinned: Boolean(pinned) || undefined,
    hidden: hidden || undefined,
  };

  return kept ? announcement : { ...announcement, href: String(href ?? "") || undefined, date: String(date) };
}

function changeAnnouncements(saved: Announcement[], releases: Release[], update: ItemsUpdate) {
  const shown = listAnnouncements(releases, saved);
  const changed = update(shown.map(announcementToItem))
    .map(itemToAnnouncement)
    .filter((announcement) => announcement.text || announcement.pinned || announcement.hidden);

  // GitHub gives only the newest releases, and sometimes none. What was changed about the others stays.
  const shownIds = shown.map(({ id }) => id);
  const others = saved.filter(({ id }) => !shownIds.includes(id));

  return others.concat(changed);
}

export function AnnouncementList() {
  const { announcements, changePart } = useDraft();
  const { releases } = useNotes();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <ItemEditor
        addLabel={text.add}
        newFields={makeFields({ date: today() })}
        items={listAnnouncements(releases, announcements).map(announcementToItem)}
        onChange={(update) => changePart("announcements", (old) => changeAnnouncements(old, releases, update))}
        canMove={false}
        searchLabel={text.search}
      />
    </AdminScreen>
  );
}
