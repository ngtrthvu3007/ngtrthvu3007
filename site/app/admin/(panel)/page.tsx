import type { NoteRow } from "@/components/admin/NoteTable";
import { Overview } from "@/components/admin/Overview";
import { adminMessages } from "@/lib/adminMessages";
import { requireAdmin } from "@/lib/auth";
import { readPictures } from "@/lib/media";
import { readAllNotes } from "@/lib/notes";
import { readProjects } from "@/lib/projects";

const { overview } = adminMessages;

export default async function AdminPage() {
  await requireAdmin();
  const [notes, projects, pictures] = await Promise.all([readAllNotes(), readProjects(), readPictures()]);
  const published = notes.filter((note) => note.status === "published").length;
  const recent: NoteRow[] = notes
    .toSorted((first, second) => second.updated.localeCompare(first.updated))
    .slice(0, 6)
    .map(({ slug, title, status, tags, date, updated }) => ({ slug, title, status, tags, date, updated }));

  return (
    <Overview
      counts={[
        { label: overview.published, value: published, path: "/admin/notes/" },
        { label: overview.drafts, value: notes.length - published, path: "/admin/notes/" },
        { label: overview.projects, value: projects.length, path: "/admin/projects/" },
        { label: overview.pictures, value: pictures.length, path: "/admin/media/" },
      ]}
      recent={recent}
    />
  );
}
