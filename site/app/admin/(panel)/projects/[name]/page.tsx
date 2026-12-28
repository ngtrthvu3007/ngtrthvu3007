import { ProjectEditor } from "@/components/admin/ProjectEditor";

export default async function ProjectScreen({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return <ProjectEditor key={name} name={name} />;
}
