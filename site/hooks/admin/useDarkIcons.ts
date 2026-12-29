import { type SyntheticEvent, useEffect } from "react";
import { patterns } from "@/constants/patterns";
import { isDarkIcon } from "@/utils/picture";

function markDarkIcon(picture: HTMLImageElement) {
  // Photos have a background of their own, so only SVG files are looked at
  const isIcon = patterns.svgFile.test(picture.src);

  picture.toggleAttribute("data-dark-icon", isIcon && isDarkIcon(picture));
}

// Marks the icons that cannot be seen on the dark admin. globals.css puts a light plate behind them.
export function useDarkIcons() {
  // Pictures that were there before the page woke up send no load event
  useEffect(() => {
    const loaded = Array.from(document.images).filter((picture) => picture.complete && picture.naturalWidth > 0);

    loaded.forEach(markDarkIcon);
  }, []);

  return ({ target }: SyntheticEvent) => {
    if (target instanceof HTMLImageElement) markDarkIcon(target);
  };
}
