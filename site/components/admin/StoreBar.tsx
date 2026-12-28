"use client";
import { UploadOutlined } from "@ant-design/icons";
import { Button, Flex, Typography, Upload } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { fill } from "@/utils/text";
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
  const typeOf = (name: string) => types.find((type) => name.toLowerCase().endsWith(type));

  return (
    <>
      <Flex wrap gap="small" className="mb-3">
        <SearchBox label={search} value={query} onChange={onSearch} />
        <Upload
          multiple
          accept={types.join(",")}
          showUploadList={false}
          beforeUpload={(file, batch) => {
            // accept only guides the file dialog, so the ending is checked here too
            setRefused(batch.map(({ name }) => name).filter((name) => !typeOf(name)));
            const type = typeOf(file.name);
            if (type) onImport(file, type);
            return false;
          }}>
          <Button icon={<UploadOutlined />}>{importLabel}</Button>
        </Upload>
      </Flex>
      {refused.length > 0 && (
        <Typography.Paragraph type="danger" role="alert" className="text-sm">
          {fill(text.importRefused, { names: refused.join(", "), types: types.join(", ") })}
        </Typography.Paragraph>
      )}
    </>
  );
}
