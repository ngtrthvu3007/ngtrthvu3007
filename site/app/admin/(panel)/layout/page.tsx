import { AdminScreen } from "@/components/admin/AdminScreen";
import { LayoutEditor } from "@/components/admin/LayoutEditor";
import { adminMessages } from "@/lib/adminMessages";
import { projects } from "@/lib/content";
import { plainNote } from "@/lib/noteData";
import { readNotes } from "@/lib/notes";
import { getReleases } from "@/lib/releases";

const { layout: text } = adminMessages;
const mostReleases = 20;

export default async function LayoutScreen() {
  const notes = await readNotes();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <LayoutEditor
        content={{
          projects,
          releases: await getReleases(mostReleases),
          notes: notes.map(plainNote),
        }}
      />
    </AdminScreen>
  );
}
