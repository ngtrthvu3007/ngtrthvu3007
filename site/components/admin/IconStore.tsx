"use client";
import { CodeOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Empty, Popconfirm } from "antd";
import { useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import type { Item } from "@/types/item";
import { copySvgCode, readSvgCode } from "@/utils/browser";
import { fillText, matchesQuery } from "@/utils/text";
import { CopyButton } from "./CopyButton";
import { useDraft } from "./DraftProvider";
import { useSidePanel } from "./SidePanel";
import { StoreBar } from "./StoreBar";

const { list, master: text } = adminMessages;

// The code itself is the address, so an icon is saved together with the rest
function toSvgAddress(code: string) {
  return `data:image/svg+xml,${encodeURIComponent(code.trim())}`;
}

// An icon with a name that is there already takes its place, and keeps the id that other items point at
function addIcon(icons: Item[], icon: Item) {
  const sameName = icons.find(({ label }) => label === icon.label);

  if (!sameName) {
    return [icon].concat(icons);
  }

  return icons.map((old) => (old.label === icon.label ? { ...icon, id: old.id } : old));
}

type IconCardProps = {
  icon: Item;
  isOpen: boolean;
  onEdit: () => void;
  onRemove: () => void;
};

function IconCard({ icon, isOpen, onEdit, onRemove }: IconCardProps) {
  const { label: name, file } = icon;
  const editLabel = fillText(list.edit, { name });
  const removeLabel = fillText(list.remove, { name });

  return (
    <li
      className={`group relative flex flex-col items-center gap-3 rounded-md border border-border px-2 pt-9 pb-3 ${
        isOpen ? "bg-surface" : ""
      }`}>
      <img src={file} width="28" height="28" alt="" className="size-7" />
      <p className="w-full truncate text-center font-mono text-tiny text-muted-foreground" title={name}>
        {name}
      </p>
      <div className="absolute end-1 top-1 flex opacity-0 group-has-focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
        {file && (
          <CopyButton
            label={fillText(text.copySvg, { name })}
            icon={<CodeOutlined />}
            copy={() => copySvgCode(file)}
          />
        )}
        <Button
          type="text"
          size="small"
          icon={<EditOutlined />}
          aria-label={editLabel}
          title={editLabel}
          onClick={onEdit}
        />
        <Popconfirm title={fillText(text.removeAsk, { name })} onConfirm={onRemove}>
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            aria-label={removeLabel}
            title={removeLabel}
          />
        </Popconfirm>
      </div>
    </li>
  );
}

// A store of files and nothing else. An icon starts with the name of its file.
export function IconStore() {
  const { master, updateMaster } = useDraft();
  const { openId, openPanel, closePanel } = useSidePanel();
  const [query, setQuery] = useState("");

  const { items, label } = master.icons;
  const shown = items.filter((icon) => matchesQuery(query, [icon.label]));

  const iconFiles = master.files.items.find(({ id }) => id === "icon");
  const types = iconFiles?.extensions ?? [".svg"];

  const importFile = async (file: File, type: string) => {
    const name = file.name.slice(0, -type.length);
    const code = await file.text();
    const icon: Item = { id: crypto.randomUUID(), label: name, file: toSvgAddress(code) };

    updateMaster("icons", (icons) => addIcon(icons, icon));
  };

  const editIcon = async ({ id, label: name, file = "" }: Item) => {
    const code = await readSvgCode(file).catch(() => "");
    const otherNames = items.filter((icon) => icon.id !== id).map((icon) => icon.label);

    openPanel({
      id,
      title: fillText(list.edit, { name }),
      fields: [
        { name: "label", label: list.label, value: name, required: true, taken: otherNames },
        { name: "code", label: text.svgCode, value: code, required: true, svg: true },
      ],
      onSave: (values) => {
        const newLabel = String(values.label).trim();
        const newFile = values.code === code ? file : toSvgAddress(String(values.code));

        updateMaster("icons", (icons) =>
          icons.map((icon) => (icon.id === id ? { ...icon, label: newLabel, file: newFile } : icon)),
        );
      },
    });
  };

  const removeIcon = (id: string) => {
    if (id === openId) closePanel();

    updateMaster("icons", (icons) => icons.filter((icon) => icon.id !== id));
  };

  return (
    <>
      <StoreBar
        search={fillText(text.search, { name: label })}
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
        {shown.map((icon) => (
          <IconCard
            key={icon.id}
            icon={icon}
            isOpen={icon.id === openId}
            onEdit={() => editIcon(icon)}
            onRemove={() => removeIcon(icon.id)}
          />
        ))}
      </ul>
    </>
  );
}
