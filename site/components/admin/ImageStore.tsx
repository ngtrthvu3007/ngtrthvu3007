"use client";
import { CopyOutlined, DeleteOutlined, ExportOutlined } from "@ant-design/icons";
import { Alert, Button, Empty, Modal, Popconfirm } from "antd";
import { type ReactNode, useState } from "react";
import { adminMessages } from "@/constants/adminMessages";
import { widestImage } from "@/constants/images";
import { patterns } from "@/constants/patterns";
import { useImageStore } from "@/hooks/admin";
import type { ImagePlace } from "@/types/image";
import type { Item } from "@/types/item";
import { fillText, matchesQuery } from "@/utils/text";
import { CopyButton } from "./CopyButton";
import { useDraft } from "./DraftProvider";
import { StoreBar } from "./StoreBar";

const { images: text, list } = adminMessages;

const fileSize = new Intl.NumberFormat("en", {
  style: "unit",
  unit: "byte",
  unitDisplay: "narrow",
  notation: "compact",
});

function folderOf(path: string) {
  return path.slice(0, path.lastIndexOf("/") + 1);
}

function fileNameOf(path: string) {
  return path.slice(folderOf(path).length);
}

function PlaceList({ places }: { places: ImagePlace[] }) {
  if (places.length === 0) return text.nothing;

  return (
    <ul>
      {places.map(({ name, href }) => (
        <li key={`${name} ${href}`}>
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
  );
}

function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </>
  );
}

type ImageDetailsProps = { image: Item; usedBy: ImagePlace[]; children: ReactNode };

function ImageDetails({ image, usedBy, children }: ImageDetailsProps) {
  const [pixels, setPixels] = useState("");

  const measure = ({ naturalWidth, naturalHeight }: HTMLImageElement) => {
    setPixels(`${naturalWidth} × ${naturalHeight}`);
  };

  return (
    <>
      <img
        src={image.file}
        alt=""
        onLoad={({ currentTarget }) => measure(currentTarget)}
        className="mx-auto max-h-[60dvh] rounded-md border border-border object-contain"
      />
      <div className="mt-5 flex flex-wrap items-start gap-4">
        <dl className="grid min-w-0 flex-1 basis-60 grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <Detail name={text.address}>{image.id}</Detail>
          <Detail name={text.pixels}>{pixels}</Detail>
          <Detail name={text.size}>{fileSize.format(image.bytes ?? 0)}</Detail>
          <Detail name={text.usedOn}>
            <PlaceList places={usedBy} />
          </Detail>
        </dl>
        <div className="flex items-center gap-1">{children}</div>
      </div>
    </>
  );
}

function ImageCard({ image, onView }: { image: Item; onView: () => void }) {
  const name = fileNameOf(image.id);

  return (
    <li className="overflow-hidden rounded-md border border-border">
      <button
        type="button"
        aria-label={fillText(text.view, { name })}
        onClick={onView}
        className="block w-full cursor-zoom-in">
        <img
          src={image.file}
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
}

type ImageFolderProps = { folder: string; images: Item[]; onView: (id: string) => void };

function ImageFolder({ folder, images, onView }: ImageFolderProps) {
  return (
    <section>
      <h2 className="pt-8 pb-3 font-mono text-sm text-muted-foreground">
        {folder} ({images.length})
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-4">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} onView={() => onView(image.id)} />
        ))}
      </ul>
    </section>
  );
}

export function ImageStore({ places }: { places: ImagePlace[] }) {
  const { master, rows, pages, projects, seo } = useDraft();
  const { uploading, problems, add, remove } = useImageStore();
  const [query, setQuery] = useState("");
  const [viewed, setViewed] = useState({ id: "", open: false });

  const { items } = master.images;
  const shown = items.filter(({ id }) => matchesQuery(query, [id]));
  const folders = Array.from(Map.groupBy(shown, ({ id }) => folderOf(id)));

  const imageFiles = master.files.items.find(({ id }) => id === "image");
  const types = imageFiles?.extensions ?? [];

  const viewedImage = items.find(({ id }) => id === viewed.id);
  const viewedName = fileNameOf(viewed.id);
  const openLabel = fillText(text.openFile, { name: viewedName });
  const removeLabel = fillText(list.remove, { name: viewedName });

  const closeModal = () => setViewed(({ id }) => ({ id, open: false }));

  const removeViewed = () => {
    closeModal();
    remove(viewed.id);
  };

  // The draft also has what was chosen a moment ago and is not saved yet
  const draft = JSON.stringify([{ ...master, images: undefined }, rows, pages, projects, seo]);
  const usedBy = places.filter(({ images }) => images.includes(viewed.id));
  const isUsed = usedBy.length > 0 || draft.includes(viewed.id);
  const isUploaded = patterns.uploadedImage.test(viewed.id);

  const findKeepReason = () => {
    if (!isUploaded) return text.original;

    return isUsed ? text.stillUsed : "";
  };
  const keepReason = findKeepReason();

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
      <p className="text-tiny text-muted-foreground">
        {fillText(text.uploadHint, { types: types.join(", "), width: widestImage })}
      </p>
      <p role="status" className="mt-2 text-sm">
        {uploading > 0 && fillText(text.uploading, { count: uploading })}
      </p>
      {problems.length > 0 && (
        <Alert
          type="error"
          showIcon
          role="alert"
          title={problems.map((problem) => (
            <p key={problem}>{problem}</p>
          ))}
          className="mt-2 text-sm wrap-anywhere"
        />
      )}
      {shown.length === 0 && (
        <Empty
          description={query.trim() ? list.noMatch : list.empty}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          className="mt-6"
        />
      )}
      {folders.map(([folder, images]) => (
        <ImageFolder
          key={folder}
          folder={folder}
          images={images}
          onView={(id) => setViewed({ id, open: true })}
        />
      ))}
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
              aria-label={openLabel}
              title={openLabel}
            />
            <CopyButton
              label={fillText(text.copy, { name: viewedName })}
              icon={<CopyOutlined />}
              copy={() => navigator.clipboard.writeText(viewed.id)}
            />
            <Popconfirm
              title={fillText(list.removeAsk, { name: viewedName })}
              disabled={Boolean(keepReason)}
              onConfirm={removeViewed}>
              <Button
                disabled={Boolean(keepReason)}
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label={removeLabel}
                title={removeLabel}
              />
            </Popconfirm>
          </ImageDetails>
        )}
        {keepReason && <p className="mt-3 text-sm text-muted-foreground">{keepReason}</p>}
      </Modal>
    </div>
  );
}
