"use client";
import { CopyOutlined, DeleteOutlined, ExportOutlined } from "@ant-design/icons";
import { Button, Empty, Modal, Popconfirm } from "antd";
import { Fragment, type ReactNode, useState } from "react";
import { patterns } from "@/constants/patterns";
import type { Item } from "@/hooks/useItemList";
import { adminMessages } from "@/lib/adminMessages";
import type { ImageUse } from "@/lib/images";
import { fill } from "@/lib/messages";
import { CopyButton } from "./CopyButton";
import { useMasterData } from "./MasterDataProvider";
import { StoreBar } from "./StoreBar";

const { images: text, list } = adminMessages;

const uploads = "/img/";
const folderOf = (path: string) => path.slice(0, path.lastIndexOf("/") + 1);
const asAddress = (name: string) =>
  uploads +
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(patterns.accent, "")
    .replaceAll("đ", "d")
    .replace(patterns.notInFileName, "-");
const size = (bytes: number) => (bytes < 1e6 ? `${Math.ceil(bytes / 1000)} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

function ImageDetails({ image, usedBy, children }: { image: Item; usedBy: ImageUse[]; children: ReactNode }) {
  const [pixels, setPixels] = useState("");
  const details: [string, ReactNode][] = [
    [text.address, image.id],
    [text.pixels, pixels],
    [text.size, size(image.bytes ?? 0)],
    [
      text.usedOn,
      usedBy.length ? (
        <ul>
          {usedBy.map(({ name, href }) => (
            <li key={name}>
              {href ? (
                <a href={href} target="_blank" className="text-primary hairline">
                  {name}
                </a>
              ) : (
                name
              )}
            </li>
          ))}
        </ul>
      ) : (
        text.nothing
      ),
    ],
  ];

  return (
    <>
      <img
        src={image.file}
        alt=""
        onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => setPixels(`${naturalWidth} × ${naturalHeight}`)}
        className="mx-auto max-h-[60dvh] rounded-md border border-border object-contain"
      />
      <div className="mt-5 flex flex-wrap items-start gap-4">
        <dl className="grid min-w-0 flex-1 basis-60 grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          {details.map(([name, value]) => (
            <Fragment key={name}>
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="wrap-anywhere">{value}</dd>
            </Fragment>
          ))}
        </dl>
        <div className="flex items-center gap-1">{children}</div>
      </div>
    </>
  );
}

export function ImageStore({ uses }: { uses: Record<string, ImageUse[]> }) {
  const { master, updateMaster } = useMasterData();
  const [query, setQuery] = useState("");
  const [viewed, setViewed] = useState({ id: "", open: false });
  const { items } = master.images;
  const types = master.files.items.find(({ id }) => id === "image")?.extensions ?? [];
  const wanted = query.trim().toLowerCase();
  const shown = items.filter(({ id }) => id.toLowerCase().includes(wanted));

  const viewedImage = items.find(({ id }) => id === viewed.id);
  const viewedName = viewed.id.slice(folderOf(viewed.id).length);
  const closeModal = () => setViewed(({ id }) => ({ id, open: false }));
  const usedBy = uses[viewed.id] ?? [];

  const add = (file: File) => {
    const path = asAddress(file.name);
    const image = { id: path, label: path, file: URL.createObjectURL(file), bytes: file.size };
    updateMaster("images", (images) => [image, ...images.filter(({ id }) => id !== path)]);
  };

  return (
    <div>
      <StoreBar
        search={text.search}
        query={query}
        onSearch={setQuery}
        importLabel={text.upload}
        types={types}
        onImport={add}
      />
      <p className="text-tiny text-muted-foreground">{fill(text.uploadHint, { types: types.join(", ") })}</p>
      {shown.length === 0 && (
        <Empty description={wanted ? list.noMatch : list.empty} image={Empty.PRESENTED_IMAGE_SIMPLE} className="mt-6" />
      )}
      {[...new Set(shown.map(({ id }) => folderOf(id)))].toSorted().map((folder) => {
        const found = shown.filter(({ id }) => folderOf(id) === folder);
        return (
          <section key={folder}>
            <h2 className="pt-8 pb-3 font-mono text-sm text-muted-foreground">
              {folder} ({found.length})
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-4">
              {found.map(({ id, file }) => {
                const name = id.slice(folder.length);
                return (
                  <li key={id} className="overflow-hidden rounded-md border border-border">
                    <button
                      type="button"
                      aria-label={fill(text.view, { name })}
                      onClick={() => setViewed({ id, open: true })}
                      className="block w-full cursor-zoom-in">
                      <img
                        src={file}
                        alt=""
                        width="1200"
                        height="630"
                        loading="lazy"
                        className="aspect-1200/630 w-full bg-surface object-contain"
                      />
                    </button>
                    <p className="truncate border-t border-border px-3 py-2 font-mono text-tiny" title={name}>
                      {name}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Modal
        open={viewed.open && Boolean(viewedImage)}
        title={viewedName}
        onCancel={closeModal}
        footer={null}
        width={880}
        centered>
        {viewedImage && (
          <ImageDetails key={viewedImage.file} image={viewedImage} usedBy={usedBy}>
            <Button
              type="text"
              size="small"
              icon={<ExportOutlined />}
              href={viewedImage.file}
              target="_blank"
              aria-label={fill(text.openFile, { name: viewedName })}
              title={fill(text.openFile, { name: viewedName })}
            />
            <CopyButton
              label={fill(text.copy, { name: viewedName })}
              icon={<CopyOutlined />}
              copy={() => navigator.clipboard.writeText(viewed.id)}
            />
            <Popconfirm
              title={fill(list.removeAsk, { name: viewedName })}
              description={usedBy.length > 0 && text.stillUsed}
              onConfirm={() => {
                closeModal();
                updateMaster("images", (images) => images.filter(({ id }) => id !== viewed.id));
              }}>
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label={fill(list.remove, { name: viewedName })}
                title={fill(list.remove, { name: viewedName })}
              />
            </Popconfirm>
          </ImageDetails>
        )}
      </Modal>
    </div>
  );
}
