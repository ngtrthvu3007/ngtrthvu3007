import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionSeconds } from "@/constants/session";
import { site } from "@/constants/site";
import { createSession, isSession } from "@/utils/session";

const secure = process.env.NODE_ENV === "production";
const prefix = secure ? "__Host-" : "";
const sessionCookie = `${prefix}admin`;
const cookieOptions = { httpOnly: true, secure, sameSite: "lax", path: "/" } as const;

export const loginCookie = `${prefix}admin-login`;
export const loginCookieOptions = { ...cookieOptions, maxAge: 600 };
export const loginPath = "/admin/login/";

export function readLoginConfig() {
  const { GITHUB_CLIENT_ID: clientId, GITHUB_CLIENT_SECRET: clientSecret, SESSION_SECRET: secret } = process.env;
  return clientId && clientSecret && secret && secret.length >= 32 ? { clientId, clientSecret, secret } : null;
}

export async function isAdmin() {
  // Temporary: no sign-in under next dev, and only with the S3 of this machine. Remove it once signing in was tried.
  if (process.env.NODE_ENV === "development" && process.env.AWS_ENDPOINT_URL) return true;
  const value = (await cookies()).get(sessionCookie)?.value;
  const config = readLoginConfig();
  return Boolean(value && config && isSession(value, site.githubId, config.secret));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect(loginPath);
}

export async function startSession(secret: string) {
  const value = createSession(site.githubId, secret);
  (await cookies()).set(sessionCookie, value, { ...cookieOptions, maxAge: sessionSeconds });
}

export async function endSession() {
  (await cookies()).set(sessionCookie, "", { ...cookieOptions, maxAge: 0 });
}
