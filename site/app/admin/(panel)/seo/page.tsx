import { AdminScreen } from "@/components/admin/AdminScreen";
import { SeoEditor } from "@/components/admin/SeoEditor";
import { live } from "@/constants/site";
import { adminMessages } from "@/lib/adminMessages";
import { readNotes } from "@/lib/notes";
import { seoPages } from "@/lib/seo";

const { seo: text } = adminMessages;

export default async function SeoScreen() {
  return (
    <AdminScreen title={text.screen} lead={text.lead} saves>
      <SeoEditor live={live} pages={seoPages(await readNotes())} />
    </AdminScreen>
  );
}
