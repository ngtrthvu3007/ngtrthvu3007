import { useState } from "react";
import { useDraft } from "@/components/admin/DraftProvider";
import { uploadImage } from "@/lib/uploadImage";
import type { Item } from "@/types/item";

function putFirst(images: Item[], image: Item) {
  const others = images.filter(({ id }) => id !== image.id);

  return [image].concat(others);
}

// Uploads a picture and puts it first in the store of images
export function useImageUpload() {
  const { updateMaster } = useDraft();
  const [uploading, setUploading] = useState(0);

  const upload = async (file: File) => {
    setUploading((count) => count + 1);
    const result = await uploadImage(file);
    setUploading((count) => count - 1);

    const { image } = result;

    if (image) {
      updateMaster("images", (images) => putFirst(images, image));
    }

    return result;
  };

  return { uploading, upload };
}
