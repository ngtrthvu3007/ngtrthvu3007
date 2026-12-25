import { AdminScreen } from "@/components/admin/AdminScreen";
import { ItemList } from "@/components/admin/ItemList";
import { site } from "@/constants/site";
import { adminMessages } from "@/lib/adminMessages";
import { readNotes } from "@/lib/notes";

const { notes: text } = adminMessages;

export default async function NotesScreen() {
  const notes = await readNotes();

  return (
    <AdminScreen
      title={text.title}
      lead={text.lead}
      siteHref={site.writing}
      add={{ label: text.add, href: "/admin/notes/new/" }}>
      <ItemList
        canAdd={false}
        items={notes.map(({ slug, title, date, tags }) => ({
          id: slug,
          label: title,
          detail: date,
          topics: tags,
          href: `/admin/notes/${slug}/`,
        }))}
      />
    </AdminScreen>
  );
}
