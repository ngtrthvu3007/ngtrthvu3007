import { AdminScreen } from "@/components/admin/AdminScreen";
import { ColorSettings } from "@/components/admin/ColorSettings";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";

const { colors: text } = adminMessages;

export default async function ColorsScreen() {
  await requireAdmin();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <ColorSettings />
    </AdminScreen>
  );
}
