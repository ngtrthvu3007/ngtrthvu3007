"use client";
import { useLightOnly } from "@/hooks/useLightOnly";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function ScrollEffects() {
  useLightOnly();
  useSmoothScroll();
  useRevealOnScroll();
  return null;
}
