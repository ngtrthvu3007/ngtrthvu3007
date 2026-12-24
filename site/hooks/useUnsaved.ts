import { useEffect, useRef } from "react";

export function useUnsaved() {
  const unsaved = useRef(false);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (unsaved.current) event.preventDefault();
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, []);

  return unsaved;
}
