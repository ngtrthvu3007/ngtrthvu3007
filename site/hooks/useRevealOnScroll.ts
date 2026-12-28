import { useEffect } from "react";
import { prefersReducedMotion } from "@/utils/motion";

export function useRevealOnScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const items = document.querySelectorAll(".rise-in-view");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, boundingClientRect, target }) => {
        target.toggleAttribute("data-waiting", !isIntersecting && boundingClientRect.top > 0);
      });
    });
    items.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      items.forEach((item) => item.removeAttribute("data-waiting"));
    };
  }, []);
}
