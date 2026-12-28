import { AdminScreen } from "@/components/admin/AdminScreen";
import { AdminSection } from "@/components/admin/AdminSection";
import { HomeEditor } from "@/components/admin/HomeEditor";
import { adminMessages } from "@/lib/adminMessages";

const { home: text } = adminMessages;

export default function HomeScreen() {
  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/" saves>
      <AdminSection title={text.sections}>
        <HomeEditor />
      </AdminSection>
    </AdminScreen>
  );
}
