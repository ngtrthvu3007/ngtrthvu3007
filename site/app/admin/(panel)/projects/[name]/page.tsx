import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/auth";
import { stackTools } from "@/lib/content";
import { readStoredProjects } from "@/lib/projects";

type EditProjectPageProps = { params: Promise<{ name: string }> };

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  await requireAdmin();
  const { name } = await params;
  const { projects, version } = await readStoredProjects();
  const project = projects.find((candidate) => candidate.name === name) ?? notFound();

  return <ProjectEditor project={project} version={version} tools={stackTools} />;
}
