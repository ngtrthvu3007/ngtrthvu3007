import Lenis from "lenis";
import { useEffect } from "react";
import { prefersReducedMotion } from "@/utils/browser";

export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
      prevent: (node) => node.classList?.contains("ant-image-preview"),
    });

    return () => lenis.destroy();
  }, []);
}
