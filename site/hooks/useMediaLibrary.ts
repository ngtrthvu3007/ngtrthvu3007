import { App } from "antd";
import { useState } from "react";
import { deletePicture } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import type { Picture } from "@/lib/media";
import { useSave } from "./useSave";

export function useMediaLibrary(initial: Picture[]) {
  const { message } = App.useApp();
  const [pictures, setPictures] = useState(initial);
  const { save } = useSave();

  const add = (picture: Picture) => setPictures((current) => [picture, ...current]);

  const remove = async (key: string) => {
    const result = await save(() => deletePicture(key));
    if (result.ok) setPictures((current) => current.filter((picture) => picture.key !== key));
  };

  const copy = async ({ src, width, height }: Picture) => {
    await navigator.clipboard.writeText(`<img src="${src}" width="${width}" height="${height}" alt="" loading="lazy">`);
    message.success(adminMessages.media.copied);
  };

  return { pictures, add, remove, copy };
}
