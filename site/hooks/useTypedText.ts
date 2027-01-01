import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/utils/motion";

const pauses = { start: 500, letter: 95, punctuation: 320, end: 900 };

function pauseAfter(text: string, typed: number) {
  if (typed === 0) return pauses.start;

  const last = text.charAt(typed - 1);
  const isPunctuation = last === "," || last === ".";
  const pause = isPunctuation ? pauses.punctuation : pauses.letter;

  return typed === text.length ? pause + pauses.end : pause;
}

export function useTypedText(text: string) {
  const [typed, setTyped] = useState<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let timer: ReturnType<typeof setTimeout>;

    const typeUpTo = (count: number) => {
      if (count > text.length) return setTyped(null);

      setTyped(count);
      timer = setTimeout(() => typeUpTo(count + 1), pauseAfter(text, count));
    };

    const start = () => typeUpTo(0);

    // Behind the loader nobody would see it
    if (document.documentElement.dataset.loader === "waiting") addEventListener("loader-leaves", start, { once: true });
    else start();

    return () => {
      clearTimeout(timer);
      removeEventListener("loader-leaves", start);
    };
  }, [text]);

  return typed;
}
