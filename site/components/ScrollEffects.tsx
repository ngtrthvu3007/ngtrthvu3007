"use client";
import { useRevealOnScroll, useSmoothScroll } from "@/hooks";

export function ScrollEffects() {
  useSmoothScroll();
  useRevealOnScroll();
  return null;
}
