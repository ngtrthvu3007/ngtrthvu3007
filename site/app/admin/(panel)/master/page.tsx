import { redirect } from "next/navigation";
import { adminPath } from "@/constants/adminPath";

export default function MasterPage() {
  redirect(`${adminPath}master/links/`);
}
