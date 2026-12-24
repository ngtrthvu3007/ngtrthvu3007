import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { requireAdmin } from "@/lib/auth";
import { readPictures } from "@/lib/media";

export default async function MediaPage() {
  await requireAdmin();
  return <MediaLibrary pictures={await readPictures()} />;
}
