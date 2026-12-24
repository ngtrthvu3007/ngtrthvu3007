import { App } from "antd";
import { useState } from "react";
import type { ActionResult } from "@/lib/adminActions";
import { adminMessages } from "@/lib/adminMessages";

const { common, errors } = adminMessages;

export function useSave() {
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);

  const save = async <Value>(action: () => Promise<ActionResult<Value>>, done = common.saved) => {
    setSaving(true);
    const result = await action().catch(() => ({ ok: false, error: errors.failed }) as const);
    setSaving(false);
    if (result.ok) message.success(done);
    else message.error(result.error, 8);
    return result;
  };

  return { save, saving };
}
