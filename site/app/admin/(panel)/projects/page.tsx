import { AdminScreen } from "@/components/admin/AdminScreen";
import { ProjectList } from "@/components/admin/ProjectList";
import { adminMessages } from "@/constants/adminMessages";

const { projects: text } = adminMessages;

export default function ProjectsScreen() {
  return (
    <AdminScreen title={text.title} lead={text.lead} siteHref="/#projects" saves>
      <ProjectList />
    </AdminScreen>
  );
}
