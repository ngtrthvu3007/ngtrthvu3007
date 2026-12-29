import { AdminScreen } from "@/components/admin/AdminScreen";
import { ProjectList } from "@/components/admin/ProjectList";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";

const { projects: text } = adminMessages;

export default async function ProjectsScreen() {
  await requireAdmin();

  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/#projects" saves>
      <ProjectList />
    </AdminScreen>
  );
}
