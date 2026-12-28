import { redirect } from "next/navigation";
import { LoginCard } from "@/components/admin/LoginCard";
import { adminMessages } from "@/constants/adminMessages";
import { isAdmin, readLoginConfig } from "@/lib/auth";

type LoginPageProps = { searchParams: Promise<{ error?: string }> };

const { login } = adminMessages;

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (await isAdmin()) redirect("/admin/");
  const { error } = await searchParams;
  const reason = error === "denied" ? login.denied : login.failed;

  return <LoginCard ready={Boolean(readLoginConfig())} error={error && reason} />;
}
