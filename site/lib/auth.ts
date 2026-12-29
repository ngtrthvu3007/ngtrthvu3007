import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminPath } from "@/constants/adminPath";
import { sessionSeconds } from "@/constants/session";
import { site } from "@/constants/site";
import { createSession, isSession } from "@/utils/session";

const shortestSecret = 32;
const loginSeconds = 600;

const secure = process.env.NODE_ENV === "production";
const prefix = secure ? "__Host-" : "";
const sessionCookie = `${prefix}admin`;

function makeCookieOptions(maxAge: number) {
  return { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge } as const;
}

export const loginCookie = `${prefix}admin-login`;
export const loginCookieOptions = makeCookieOptions(loginSeconds);
export const loginPath = `${adminPath}login/`;

export function readLoginConfig() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const secret = process.env.SESSION_SECRET;

  if (!clientId || !clientSecret || !secret) return null;
  if (secret.length < shortestSecret) return null;

  return { clientId, clientSecret, secret };
}

export async function isAdmin() {
  const store = await cookies();
  const value = store.get(sessionCookie)?.value;
  const config = readLoginConfig();

  if (!value || !config) return false;

  return isSession(value, site.githubId, config.secret);
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect(loginPath);
}

export async function startSession(secret: string) {
  const store = await cookies();
  const value = createSession(site.githubId, secret);

  store.set(sessionCookie, value, makeCookieOptions(sessionSeconds));
}

export async function endSession() {
  const store = await cookies();

  store.set(sessionCookie, "", makeCookieOptions(0));
}
