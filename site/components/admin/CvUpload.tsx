"use client";
import { ExportOutlined, UploadOutlined } from "@ant-design/icons";
import { Alert, Button, Flex, Upload } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { largestImage } from "@/constants/images";
import { site } from "@/constants/site";
import { uploadCv } from "@/lib/cvActions";
import { today } from "@/utils/note";
import { fillText } from "@/utils/text";
import { AdminSection } from "./AdminSection";

const { cv: text, images } = adminMessages;

async function sendCv(file: File) {
  if (file.size > largestImage) return { problem: text.tooLarge };

  const form = new FormData();
  form.set("file", file);

  return uploadCv(form).catch(() => ({ problem: images.failed }));
}

type CvUploadProps = { day?: string; onSave: (day: string) => void };

export function CvUpload({ day, onSave }: CvUploadProps) {
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    setBusy(true);
    const result = await sendCv(file);
    setBusy(false);

    setProblem(result.problem);
    if (!result.problem) onSave(today());
  };

  // Without false, antd sends the file by itself
  const takeFile = (file: File) => {
    upload(file);

    return false;
  };

  return (
    <AdminSection title={text.title}>
      <p role="status" className="text-sm">
        {day ? fillText(text.saved, { day }) : text.missing}
      </p>
      <p className="mt-1 mb-4 text-tiny text-muted-foreground">{fillText(text.hint, { address: site.cv })}</p>
      <Flex wrap gap="small">
        <Upload accept=".pdf" showUploadList={false} beforeUpload={takeFile}>
          <Button icon={<UploadOutlined />} loading={busy}>
            {text.upload}
          </Button>
        </Upload>
        {day && (
          <Button icon={<ExportOutlined />} href={site.cv} target="_blank">
            {text.open}
          </Button>
        )}
      </Flex>
      {problem && <Alert type="error" showIcon role="alert" title={problem} className="mt-4 text-sm" />}
    </AdminSection>
  );
}
