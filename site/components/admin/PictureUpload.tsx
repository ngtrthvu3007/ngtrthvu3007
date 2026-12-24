"use client";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Upload } from "antd";
import { useSave } from "@/hooks/useSave";
import { uploadPicture } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";
import type { Picture } from "@/lib/media";

type PictureUploadProps = { label: string; multiple?: boolean; onUploaded: (picture: Picture) => void };

export function PictureUpload({ label, multiple = false, onUploaded }: PictureUploadProps) {
  const { save, saving } = useSave();

  return (
    <Upload
      accept="image/jpeg,image/png,image/webp"
      multiple={multiple}
      showUploadList={false}
      customRequest={async ({ file }) => {
        const form = new FormData();
        form.set("file", file);
        const result = await save(() => uploadPicture(form), adminMessages.media.uploaded);
        if (result.ok) onUploaded(result.value);
      }}>
      <Button icon={<UploadOutlined />} loading={saving}>
        {label}
      </Button>
    </Upload>
  );
}
