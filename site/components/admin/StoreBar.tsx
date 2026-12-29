"use client";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Flex, Typography, Upload } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { fillText } from "@/utils/text";
import { SearchBox } from "./SearchBox";

const { master: text } = adminMessages;

type StoreBarProps = {
  search: string;
  query: string;
  onSearch: (query: string) => void;
  importLabel: string;
  types: string[];
  onImport: (file: File, type: string) => void;
};

// Search and import, for a store of files
export function StoreBar({ search, query, onSearch, importLabel, types, onImport }: StoreBarProps) {
  const [refused, setRefused] = useState<string[]>([]);

  const findType = ({ name }: File) => types.find((type) => name.toLowerCase().endsWith(type));

  // The file dialog only suggests the types, so the ending is checked here too. Called for every file of the batch.
  const takeFile = (file: File, batch: File[]) => {
    const type = findType(file);
    const refusedFiles = batch.filter((other) => !findType(other));

    setRefused(refusedFiles.map(({ name }) => name));
    if (type) onImport(file, type);

    return false;
  };

  return (
    <>
      <Flex wrap gap="small" className="mb-3">
        <SearchBox label={search} value={query} onChange={onSearch} />
        <Upload
          multiple
          accept={types.join(",")}
          showUploadList={false}
          beforeUpload={takeFile}>
          <Button icon={<UploadOutlined />}>{importLabel}</Button>
        </Upload>
      </Flex>
      {refused.length > 0 && (
        <Typography.Paragraph type="danger" role="alert" className="text-sm">
          {fillText(text.importRefused, { names: refused.join(", "), types: types.join(", ") })}
        </Typography.Paragraph>
      )}
    </>
  );
}
