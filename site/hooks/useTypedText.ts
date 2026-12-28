import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/utils/motion";

const pauses = { start: 500, letter: 95, punctuation: 320, end: 900 };

const pauseAfter = (text: string, typed: number) => {
  if (typed === 0) return pauses.start;
  const pause = ",.".includes(text.charAt(typed - 1)) ? pauses.punctuation : pauses.letter;
  return typed === text.length ? pause + pauses.end : pause;
};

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
    typeUpTo(0);

    return () => clearTimeout(timer);
  }, [text]);

  return typed;
}
