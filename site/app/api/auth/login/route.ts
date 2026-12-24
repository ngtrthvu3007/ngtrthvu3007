import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { loginCookie, loginCookieOptions, loginPath, readLoginConfig } from "@/lib/auth";

export async function GET() {
  const config = readLoginConfig();
  if (!config) redirect(loginPath);

  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  (await cookies()).set(loginCookie, `${state}.${verifier}`, loginCookieOptions);

  const query = new URLSearchParams({
    client_id: config.clientId,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    allow_signup: "false",
  });
  redirect(`https://github.com/login/oauth/authorize?${query}`);
}
