import "server-only";
import { cache } from "react";
import { contactRules } from "@/constants/contact";
import { readJson } from "./storage";

export const settingsKey = "content/settings.json";

export const defaultSettings = { announcementCount: 5, homeNoteCount: 4, notesPerPage: 10, contact: contactRules };

export type Settings = typeof defaultSettings;

export const readStoredSettings = cache(async () => {
  const stored = await readJson<Partial<Settings>>(settingsKey);
  return { settings: { ...defaultSettings, ...stored?.value }, version: stored?.version ?? null };
});

export const getSettings = async (): Promise<Settings> => (await readStoredSettings()).settings;
