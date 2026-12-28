import { AdminScreen } from "@/components/admin/AdminScreen";
import { ImageStore } from "@/components/admin/ImageStore";
import { adminMessages } from "@/constants/adminMessages";
import { readNotes } from "@/lib/notes";
import { getDraft } from "@/lib/siteStore";
import { imageUses } from "@/utils/imageUses";

const { images: text } = adminMessages;

export default async function ImagesScreen() {
  const { data } = await getDraft();

  return (
    <AdminScreen title={text.title} lead={text.lead} saves="itself">
      <ImageStore uses={imageUses(await readNotes(), data)} />
    </AdminScreen>
  );
}
