import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { readStoredSettings } from "@/lib/settings";

export default async function SettingsPage() {
  await requireAdmin();
  return <SettingsForm {...await readStoredSettings()} />;
}
