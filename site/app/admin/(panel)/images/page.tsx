import { AdminScreen } from "@/components/admin/AdminScreen";
import { ImageStore } from "@/components/admin/ImageStore";
import { adminMessages } from "@/lib/adminMessages";
import { imageUses } from "@/lib/images";
import { readNotes } from "@/lib/notes";

const { images: text } = adminMessages;

export default async function ImagesScreen() {
  return (
    <AdminScreen title={text.title} lead={text.lead}>
      <ImageStore uses={imageUses(await readNotes())} />
    </AdminScreen>
  );
}
