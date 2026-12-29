import { useEffect } from "react";
import { prefersReducedMotion } from "@/utils/browser";

function markWaiting({ isIntersecting, boundingClientRect, target }: IntersectionObserverEntry) {
  const isBelow = !isIntersecting && boundingClientRect.top > 0;

  target.toggleAttribute("data-waiting", isBelow);
}

export function useRevealOnScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const items = document.querySelectorAll(".rise-in-view");
    const observer = new IntersectionObserver((entries) => entries.forEach(markWaiting));

    items.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      items.forEach((item) => item.removeAttribute("data-waiting"));
    };
  }, []);
}
