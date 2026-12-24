export type Settings = { announcementCount: number; homeNoteCount: number; notesPerPage: number };

const defaults: Settings = { announcementCount: 5, homeNoteCount: 4, notesPerPage: 10 };

export async function getSettings(): Promise<Settings> {
  return defaults;
}
