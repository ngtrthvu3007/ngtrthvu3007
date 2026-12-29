import { AdminScreen } from "@/components/admin/AdminScreen";
import { LayoutEditor } from "@/components/admin/LayoutEditor";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";
import { readServerContent } from "@/lib/serverContent";

const { layout: text } = adminMessages;

export default async function LayoutScreen() {
  await requireAdmin();

  const content = await readServerContent();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <LayoutEditor content={content} />
    </AdminScreen>
  );
}
