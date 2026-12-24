import { useState } from "react";
import type { ActionResult } from "@/lib/adminActions";
import { useSave } from "./useSave";
import { useUnsaved } from "./useUnsaved";

type Version = string | null;

export function useVersionedForm(
  initialVersion: Version,
  send: (fields: unknown, version: Version) => Promise<ActionResult<{ version: Version }>>,
) {
  const [version, setVersion] = useState(initialVersion);
  const { save, saving } = useSave();
  const unsaved = useUnsaved();

  const submit = async (fields: unknown) => {
    unsaved.current = false;
    const result = await save(() => send(fields, version));
    if (result.ok) setVersion(result.value.version);
    else unsaved.current = true;
  };
  const change = () => {
    unsaved.current = true;
  };

  return { saving, submit, change };
}
