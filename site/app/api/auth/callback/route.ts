import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { adminPath } from "@/constants/adminPath";
import { site } from "@/constants/site";
import { loginCookie, loginCookieOptions, loginPath, readLoginConfig, startSession } from "@/lib/auth";
import { isSameText, sign } from "@/utils/session";

const longestWait = 10_000;

async function readGithubId(code: string, verifier: string, clientId: string, clientSecret: string) {
  const signal = AbortSignal.timeout(longestWait);

  const exchange = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, code_verifier: verifier }),
    cache: "no-store",
    signal,
  });
  const { access_token: token }: { access_token?: string } = await exchange.json();

  if (!token) return null;

  const response = await fetch("https://api.github.com/user", {
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal,
  });

  if (!response.ok) return null;

  const { id }: { id?: unknown } = await response.json();

  return id;
}

export async function GET({ nextUrl }: NextRequest) {
  const config = readLoginConfig();
  const jar = await cookies();
  const [state = "", verifier = "", signature = ""] = jar.get(loginCookie)?.value.split(".") ?? [];

  // It is only good for one try
  jar.set(loginCookie, "", { ...loginCookieOptions, maxAge: 0 });

  const isOurs = config && isSameText(signature, sign(`${state}.${verifier}`, config.secret));

  // Only the login page starts this. Nobody else may learn its address from here.
  if (!isOurs) notFound();

  const code = nextUrl.searchParams.get("code");
  const returned = nextUrl.searchParams.get("state") ?? "";

  if (!code || !isSameText(state, returned)) redirect(`${loginPath}?error=failed`);

  const id = await readGithubId(code, verifier, config.clientId, config.clientSecret).catch(() => null);

  if (id === null) redirect(`${loginPath}?error=failed`);
  if (id !== site.githubId) redirect(`${loginPath}?error=denied`);

  await startSession(config.secret);

  redirect(adminPath);
}
