import { AdminScreen } from "@/components/admin/AdminScreen";
import { LayoutEditor } from "@/components/admin/LayoutEditor";
import { adminMessages } from "@/constants/adminMessages";
import { readNotes } from "@/lib/notes";
import { getReleases } from "@/lib/releases";
import { getDraft } from "@/lib/siteStore";
import { plainNote } from "@/utils/note";

const { layout: text } = adminMessages;
const mostReleases = 20;

export default async function LayoutScreen() {
  const notes = await readNotes();
  const { data } = await getDraft();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <LayoutEditor
        content={{
          releases: await getReleases(data.projects, mostReleases),
          notes: notes.map(plainNote),
        }}
      />
    </AdminScreen>
  );
}
