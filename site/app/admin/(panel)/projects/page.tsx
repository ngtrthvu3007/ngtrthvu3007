import { ProjectTable } from "@/components/admin/ProjectTable";
import { requireAdmin } from "@/lib/auth";
import { readStoredProjects } from "@/lib/projects";

export default async function ProjectsPage() {
  await requireAdmin();
  return <ProjectTable {...await readStoredProjects()} />;
}
