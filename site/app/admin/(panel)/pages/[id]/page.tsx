import { PageEditor } from "@/components/admin/PageEditor";
import { requireAdmin } from "@/lib/auth";
import { readServerContent } from "@/lib/serverContent";

export default async function PageScreen({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id } = await params;
  const content = await readServerContent();

  return <PageEditor key={id} id={id} content={content} />;
}
