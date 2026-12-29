import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { loginCookie, loginCookieOptions, loginPath, readLoginConfig } from "@/lib/auth";
import { sign } from "@/utils/session";

const secretBytes = 32;

function makeSecret() {
  return randomBytes(secretBytes).toString("base64url");
}

export async function GET() {
  const config = readLoginConfig();

  if (!config) redirect(loginPath);

  const state = makeSecret();
  const verifier = makeSecret();
  const challenge = createHash("sha256").update(verifier).digest("base64url");

  const jar = await cookies();
  const text = `${state}.${verifier}`;
  jar.set(loginCookie, `${text}.${sign(text, config.secret)}`, loginCookieOptions);

  const query = new URLSearchParams({
    client_id: config.clientId,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    allow_signup: "false",
  });

  redirect(`https://github.com/login/oauth/authorize?${query}`);
}
