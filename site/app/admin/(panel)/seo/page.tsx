import { AdminScreen } from "@/components/admin/AdminScreen";
import { SeoEditor } from "@/components/admin/SeoEditor";
import { adminMessages } from "@/constants/adminMessages";
import { live } from "@/constants/site";
import { readNotes } from "@/lib/notes";

const { seo: text } = adminMessages;

export default async function SeoScreen() {
  const notes = (await readNotes()).map(({ slug, title, summary, seo }) => ({ slug, title, summary, seo }));

  return (
    <AdminScreen title={text.screen} lead={text.lead} saves>
      <SeoEditor live={live} notes={notes} />
    </AdminScreen>
  );
}
