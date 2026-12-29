import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/auth";

export default async function ProjectScreen({ params }: { params: Promise<{ name: string }> }) {
  await requireAdmin();

  const { name } = await params;

  return <ProjectEditor key={name} name={name} />;
}
