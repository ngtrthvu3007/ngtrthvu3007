"use client";
import { Image } from "antd";
import type { Media } from "@/lib/content";
import { messages } from "@/lib/messages";
import { ProjectVideo } from "./ProjectVideo";

export function ProjectMedia({ media }: { media: Media }) {
  if (media.video) return <ProjectVideo media={media} />;

  const { src, width, height, alt } = media;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      loading="lazy"
      preview={{ cover: messages.projects.zoom }}
      classNames={{ root: "block overflow-hidden rounded-xl border border-border" }}
      styles={{ root: { width: "100%", height: "auto" }, image: { height: "auto", display: "block" } }}
    />
  );
}
