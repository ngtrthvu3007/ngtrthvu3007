import { AdminScreen } from "@/components/admin/AdminScreen";
import { PageList } from "@/components/admin/PageList";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";

const { pages: text } = adminMessages;

export default async function PagesScreen() {
  await requireAdmin();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <PageList />
    </AdminScreen>
  );
}
