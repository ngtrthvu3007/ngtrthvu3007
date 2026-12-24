"use client";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function ScrollEffects() {
  useSmoothScroll();
  useRevealOnScroll();
  return null;
}
