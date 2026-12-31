"use client";
import { useVisitCount } from "@/hooks";

export function VisitCounter() {
  useVisitCount();
  return null;
}
