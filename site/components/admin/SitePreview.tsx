"use client";
import { useEffect, useRef } from "react";

// The real home page in a frame, with these colours on top. In a column with a height it takes what is left.
export function SitePreview({ css, title }: { css: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  const paint = () => {
    const page = frame.current?.contentDocument;
    if (!page?.head) return;

    // The published colours stand later in the page and would win. Switched off and not removed: React owns them.
    const published = page.querySelector<HTMLStyleElement>("#site-colors")?.sheet;
    if (published) published.disabled = true;

    const style = page.getElementById("preview-colors") ?? page.head.appendChild(page.createElement("style"));
    style.id = "preview-colors";
    style.textContent = css;
  };

  useEffect(paint, [css]);

  return (
    <iframe
      ref={frame}
      src="/"
      title={title}
      onLoad={paint}
      className="h-80 w-full rounded-md border border-border xl:h-auto xl:min-h-0 xl:flex-1"
    />
  );
}
