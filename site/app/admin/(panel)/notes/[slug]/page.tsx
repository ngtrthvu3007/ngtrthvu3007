import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { Fields } from "@/components/admin/Fields";
import { ItemList } from "@/components/admin/ItemList";
import { adminMessages } from "@/lib/adminMessages";
import { readNotes } from "@/lib/notes";
import { notePath } from "@/lib/site";

const { common, notes: text } = adminMessages;

export default async function NoteScreen({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const notes = await readNotes();
  const note = notes.find((item) => item.slug === slug);
  if (!note && slug !== "new") notFound();
  const related = notes.filter((item) => note?.related.includes(item.slug));

  return (
    <AdminScreen
      title={note?.title ?? text.add}
      parent={{ name: text.title, href: "/admin/notes/" }}
      siteHref={note && notePath(note.slug)}>
      <AdminSection title={common.details}>
        <Fields
          fields={[
            { name: "heading", label: text.heading, value: note?.title },
            { name: "slug", label: text.slug, value: note?.slug },
            { name: "summary", label: text.summary, value: note?.summary },
            { name: "topics", label: text.topics, value: note?.tags ?? [], from: "topics" },
            { name: "date", label: text.date, value: note?.date },
          ]}
        />
      </AdminSection>
      <AdminSection title={text.body}>
        <p className="rounded-md border border-dashed border-input px-6 py-16 text-center text-sm text-muted-foreground">
          {text.editor}
        </p>
      </AdminSection>
      <AdminSection title={text.related}>
        <ItemList
          detail={{ label: text.slug, required: true }}
          items={related.map((item) => ({ id: item.slug, label: item.title, detail: item.slug }))}
        />
      </AdminSection>
    </AdminScreen>
  );
}
