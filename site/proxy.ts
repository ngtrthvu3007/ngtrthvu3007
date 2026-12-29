import { type NextRequest, NextResponse } from "next/server";
import { adminPath } from "./constants/adminPath";

const adminFolder = "/admin/";

// Amplify hands over /%61dmin/ as it was typed, and then opens /admin/
function decodePath(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

// The pages of the admin are in app/admin. With another address in the environment, /admin/ itself does not exist.
// Not done with rewrites in next.config.ts: Next lists those in a file that every visitor can open.
export function proxy({ nextUrl }: NextRequest) {
  const url = nextUrl.clone();

  if (url.pathname.startsWith(adminPath)) {
    url.pathname = url.pathname.replace(adminPath, adminFolder);

    return NextResponse.rewrite(url);
  }

  if (decodePath(url.pathname).startsWith(adminFolder)) {
    url.pathname = "/no/such/page/";

    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

// On Amplify every request that comes through here takes half a second longer, so the public pages stay out.
// The home page stays out too: the pattern asks for at least one character.
export const config = {
  matcher: "/((?!_next/|img/|media/|api/|writing/|projects/|(?:feed\\.xml|sitemap\\.xml|robots\\.txt|cv\\.pdf)$).+)",
};
