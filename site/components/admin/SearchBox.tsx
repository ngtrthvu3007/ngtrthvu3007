"use client";
import { SearchOutlined } from "@ant-design/icons";
import { Input } from "antd";

type SearchBoxProps = { label: string; value: string; onChange: (value: string) => void };

export const SearchBox = ({ label, value, onChange }: SearchBoxProps) => (
  <Input
    allowClear
    prefix={<SearchOutlined />}
    value={value}
    placeholder={label}
    aria-label={label}
    onChange={({ target }) => onChange(target.value)}
    className="min-w-48 flex-1 py-1"
  />
);
