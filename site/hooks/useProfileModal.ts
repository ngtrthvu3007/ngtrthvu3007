import { useState } from "react";

export function useProfileModal() {
  const [open, setOpen] = useState<boolean>();

  return { open, show: () => setOpen(true), hide: () => setOpen(false) };
}
