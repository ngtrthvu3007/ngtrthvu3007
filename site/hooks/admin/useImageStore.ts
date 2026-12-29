import { useState } from "react";
import { useDraft } from "@/components/admin/DraftProvider";
import { adminMessages } from "@/constants/adminMessages";
import { removeImage } from "@/lib/imageActions";
import { fillText } from "@/utils/text";
import { useImageUpload } from "./useImageUpload";

const { images: text } = adminMessages;

function describeProblem(name: string, problem: string) {
  return fillText(text.uploadFailed, { name, problem });
}

export function useImageStore() {
  const { updateMaster } = useDraft();
  const { uploading, upload } = useImageUpload();
  const [problems, setProblems] = useState<string[]>([]);

  const add = async (file: File) => {
    if (!uploading) setProblems([]);

    const { problem } = await upload(file);

    if (problem) {
      setProblems((old) => old.concat(describeProblem(file.name, problem)));
    }
  };

  const remove = async (path: string) => {
    const { problem } = await removeImage(path).catch(() => ({ problem: text.failed }));

    if (problem) {
      setProblems([describeProblem(path, problem)]);
      return;
    }

    updateMaster("images", (images) => images.filter(({ id }) => id !== path));
  };

  return { uploading, problems, add, remove };
}
