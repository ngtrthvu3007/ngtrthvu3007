"use client";
import { useTypedText } from "@/hooks/useTypedText";

export function TypedText({ text }: { text: string }) {
  const typed = useTypedText(text);

  if (typed === null) return text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, typed)}
        <span className="relative inline-block w-0 after:absolute after:bottom-[-0.1em] after:left-[0.04em] after:h-[1em] after:w-0.5 after:animate-caret after:bg-accent-soft" />
        <span className="text-transparent">{text.slice(typed)}</span>
      </span>
    </>
  );
}
