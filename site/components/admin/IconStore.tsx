"use client";
import { CodeOutlined, CopyOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Empty, Popconfirm } from "antd";
import { useState } from "react";
import { adminMessages } from "@/lib/adminMessages";
import { copyPicture, copySvgCode, readSvgCode } from "@/lib/copyIcon";
import { fill } from "@/lib/messages";
import { CopyButton } from "./CopyButton";
import { useDraft } from "./DraftProvider";
import { useSidePanel } from "./SidePanel";
import { StoreBar } from "./StoreBar";

const { list, master: text } = adminMessages;

// The code itself is the address, so an icon is saved together with the rest
const asFile = (code: string) => `data:image/svg+xml,${encodeURIComponent(code.trim())}`;

// A store of files and nothing else. An icon starts with the name of its file; importing that name again replaces the file.
// Other items point at the id, so a new name breaks nothing.
export function IconStore() {
  const { master, updateMaster } = useDraft();
  const { openId, openPanel, closePanel } = useSidePanel();
  const [query, setQuery] = useState("");
  const { items, label } = master.icons;
  const types = master.files.items.find(({ id }) => id === "icon")?.extensions ?? [".svg"];
  const shown = items.filter((icon) => icon.label.toLowerCase().includes(query.trim().toLowerCase()));

  const importFile = async (file: File, type: string) => {
    const name = file.name.slice(0, -type.length);
    const icon = { id: crypto.randomUUID(), label: name, file: asFile(await file.text()) };
    updateMaster("icons", (icons) =>
      icons.some((old) => old.label === name)
        ? icons.map((old) => (old.label === name ? { ...icon, id: old.id } : old))
        : [icon, ...icons],
    );
  };

  const edit = async (id: string, name: string, file = "") => {
    const code = await readSvgCode(file).catch(() => "");
    openPanel({
      id,
      title: fill(list.edit, { name }),
      fields: [
        {
          name: "label",
          label: list.label,
          value: name,
          required: true,
          taken: items.filter((icon) => icon.id !== id).map((icon) => icon.label),
        },
        { name: "code", label: text.svgCode, value: code, required: true, svg: true },
      ],
      onSave: (values) => {
        const next = {
          label: String(values.label).trim(),
          file: values.code === code ? file : asFile(String(values.code)),
        };
        updateMaster("icons", (icons) => icons.map((icon) => (icon.id === id ? { ...icon, ...next } : icon)));
      },
    });
  };

  return (
    <>
      <StoreBar
        search={fill(text.search, { name: label })}
        query={query}
        onSearch={setQuery}
        importLabel={text.importIcons}
        types={types}
        onImport={importFile}
      />
      {shown.length === 0 && (
        <Empty description={query.trim() ? list.noMatch : list.empty} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3">
        {shown.map(({ id, label: name, file }) => (
          <li
            key={id}
            className={`group relative flex flex-col items-center gap-3 rounded-md border border-border px-2 pt-9 pb-3 ${
              id === openId ? "bg-surface" : ""
            }`}>
            <img src={file} width="28" height="28" alt="" className="size-7" />
            <p className="w-full truncate text-center font-mono text-tiny text-muted-foreground" title={name}>
              {name}
            </p>
            <div className="absolute end-1 top-1 flex opacity-0 group-has-focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
              {file && (
                <>
                  <CopyButton
                    label={fill(text.copyIcon, { name })}
                    icon={<CopyOutlined />}
                    copy={() => copyPicture(file)}
                  />
                  <CopyButton
                    label={fill(text.copySvg, { name })}
                    icon={<CodeOutlined />}
                    copy={() => copySvgCode(file)}
                  />
                </>
              )}
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                aria-label={fill(list.edit, { name })}
                title={fill(list.edit, { name })}
                onClick={() => edit(id, name, file)}
              />
              <Popconfirm
                title={fill(text.removeAsk, { name })}
                onConfirm={() => {
                  if (id === openId) closePanel();
                  updateMaster("icons", (icons) => icons.filter((icon) => icon.id !== id));
                }}>
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label={fill(list.remove, { name })}
                  title={fill(list.remove, { name })}
                />
              </Popconfirm>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
