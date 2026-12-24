"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { patterns } from "@/constants/patterns";
import { InputError, readNoteFields, readProjectFields, readSettingsFields, readSlug } from "./adminInput";
import { adminMessages } from "./adminMessages";
import { endSession, isAdmin, loginPath } from "./auth";
import type { Project } from "./content";
import { savePicture } from "./media";
import { hasNoteFile, noteKey, readAllNotes, type StoredNote } from "./notes";
import { projectsKey, readStoredProjects } from "./projects";
import { settingsKey } from "./settings";
import { ConflictError, deleteObject, storageReady, writeJson } from "./storage";

export type ActionResult<Value> = { ok: true; value: Value } | { ok: false; error: string };
type Version = string | null;

const { errors, storageOff } = adminMessages;

async function run<Value>(work: () => Promise<Value>): Promise<ActionResult<Value>> {
  if (!(await isAdmin())) return { ok: false, error: errors.signedOut };
  if (!storageReady) return { ok: false, error: storageOff };
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    if (error instanceof InputError) return { ok: false, error: error.message };
    if (error instanceof ConflictError) return { ok: false, error: errors.conflict };
    console.error("Admin action failed", error);
    return { ok: false, error: errors.failed };
  }
}

const readVersion = (version: unknown): Version => (typeof version === "string" && version ? version : null);

const rebuildSite = () => revalidatePath("/", "layout");

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });

export async function saveNote(address: string, input: unknown, version: Version, isNew: boolean) {
  return run(async () => {
    const slug = readSlug(address);
    const fields = readNoteFields(input);
    const current = (await readAllNotes()).find((note) => note.slug === slug);
    if (isNew && current) throw new InputError(errors.slugTaken);
    if (!isNew && !current) throw new ConflictError();

    const updated = today();
    const published = fields.status === "published";
    const note: StoredNote = {
      ...fields,
      shareText: current && current.shareText !== current.description ? current.shareText : "",
      image: current?.image,
      date: current?.date || (published ? updated : ""),
      updated,
      format: current?.format ?? "md",
    };
    const saved = await writeJson(noteKey(slug), note, readVersion(version));
    if (published || current?.status === "published") rebuildSite();
    return { version: saved, date: note.date, updated };
  });
}

export async function deleteNote(address: string) {
  return run(async () => {
    const slug = readSlug(address);
    if (await hasNoteFile(slug)) throw new InputError(errors.noteInCode);
    await deleteObject(noteKey(slug));
    rebuildSite();
  });
}

export async function saveProject(name: string, input: unknown, version: Version) {
  return run(async () => {
    const { projects } = await readStoredProjects();
    const current = projects.find((project) => project.name === name);
    if (!current) throw new ConflictError();
    const next = readProjectFields(input, current);
    const saved = await writeJson(
      projectsKey,
      projects.map((project) => (project.name === name ? next : project)),
      readVersion(version),
    );
    rebuildSite();
    return { version: saved };
  });
}

export async function saveProjectOrder(names: string[], version: Version) {
  return run(async () => {
    const { projects } = await readStoredProjects();
    const ordered = (Array.isArray(names) ? names : [])
      .map((name) => projects.find((project) => project.name === name))
      .filter((project): project is Project => Boolean(project));
    if (new Set(ordered).size !== projects.length || ordered.length !== projects.length) throw new ConflictError();
    const saved = await writeJson(projectsKey, ordered, readVersion(version));
    rebuildSite();
    return { version: saved };
  });
}

export async function saveSettings(input: unknown, version: Version) {
  return run(async () => {
    const saved = await writeJson(settingsKey, readSettingsFields(input), readVersion(version));
    rebuildSite();
    return { version: saved };
  });
}

export async function uploadPicture(form: FormData) {
  return run(() => savePicture(form.get("file")));
}

export async function deletePicture(key: string) {
  return run(async () => {
    if (typeof key !== "string" || !patterns.mediaKey.test(key)) throw new InputError(errors.failed);
    const [notes, { projects }] = await Promise.all([readAllNotes(), readStoredProjects()]);
    if (JSON.stringify([notes, projects]).includes(key)) throw new InputError(errors.pictureUsed);
    await deleteObject(key);
  });
}

export async function signOut() {
  await endSession();
  redirect(loginPath);
}
