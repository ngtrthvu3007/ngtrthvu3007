import { AdminScreen } from "@/components/admin/AdminScreen";
import { ImageStore } from "@/components/admin/ImageStore";
import { adminMessages } from "@/lib/adminMessages";
import { imageUses } from "@/lib/images";
import { readNotes } from "@/lib/notes";
import { getDraft } from "@/lib/siteStore";

const { images: text } = adminMessages;

export default async function ImagesScreen() {
  const { data } = await getDraft();

  return (
    <AdminScreen title={text.title} lead={text.lead} saves="itself">
      <ImageStore uses={imageUses(await readNotes(), data)} />
    </AdminScreen>
  );
}
