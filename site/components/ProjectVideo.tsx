"use client";
import { useAutoPlay } from "@/hooks/useAutoPlay";
import type { Media } from "@/lib/content";

export function ProjectVideo({ media: { video, src, width, height, alt } }: { media: Media }) {
  const videoRef = useAutoPlay();

  return (
    <video
      ref={videoRef}
      controls
      muted
      loop
      playsInline
      preload="none"
      src={video}
      poster={src}
      width={width}
      height={height}
      aria-label={alt}
      style={{ aspectRatio: `${width} / ${height}` }}
      className="block h-auto w-full rounded-xl border border-border object-cover object-left"
    />
  );
}
