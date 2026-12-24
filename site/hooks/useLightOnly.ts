import { useEffect } from "react";
import { MODE_STORAGE_KEY } from "tw-fuse/react";

export function useLightOnly() {
  useEffect(() => {
    const ignoreAdminMode = (event: StorageEvent) => {
      if (event.key === MODE_STORAGE_KEY) event.stopImmediatePropagation();
    };
    addEventListener("storage", ignoreAdminMode, { capture: true });
    return () => removeEventListener("storage", ignoreAdminMode, { capture: true });
  }, []);
}
