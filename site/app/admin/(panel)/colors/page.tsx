import { AdminScreen } from "@/components/admin/AdminScreen";
import { ColorSettings } from "@/components/admin/ColorSettings";
import { adminMessages } from "@/constants/adminMessages";

const { colors: text } = adminMessages;

export default function ColorsScreen() {
  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <ColorSettings />
    </AdminScreen>
  );
}
