"use client";
import { useEffect, useRef } from "react";

// The real home page in a frame, with these colours on top
export function SitePreview({ css, title }: { css: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  const paint = () => {
    const page = frame.current?.contentDocument;
    if (!page?.head) return;
    const style = page.getElementById("preview-colors") ?? page.head.appendChild(page.createElement("style"));
    style.id = "preview-colors";
    style.textContent = css;
  };
  useEffect(paint, [css]);

  return (
    <iframe ref={frame} src="/" title={title} onLoad={paint} className="h-150 w-full rounded-md border border-border" />
  );
}
