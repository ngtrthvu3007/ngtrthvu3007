import { AdminScreen } from "@/components/admin/AdminScreen";
import { ImageStore } from "@/components/admin/ImageStore";
import { adminMessages } from "@/constants/adminMessages";
import { requireAdmin } from "@/lib/auth";
import { readNotes } from "@/lib/notes";
import { getDraft } from "@/lib/siteStore";
import { imagePlaces } from "@/utils/images";

const { images: text } = adminMessages;

export default async function ImagesScreen() {
  await requireAdmin();

  const { data } = await getDraft();
  const notes = await readNotes();

  return (
    <AdminScreen title={text.title} lead={text.lead}>
      <ImageStore places={imagePlaces(notes, data)} />
    </AdminScreen>
  );
}
