import { type NextRequest, NextResponse } from "next/server";
import { adminPath } from "./constants/adminPath";

const adminFolder = "/admin/";

// The pages of the admin are in app/admin. With another address in the environment, /admin/ itself does not exist.
// Not done with rewrites in next.config.ts: Next lists those in a file that every visitor can open.
export function proxy({ nextUrl }: NextRequest) {
  const url = nextUrl.clone();

  if (url.pathname.startsWith(adminPath)) {
    url.pathname = url.pathname.replace(adminPath, adminFolder);

    return NextResponse.rewrite(url);
  }

  if (url.pathname.startsWith(adminFolder)) {
    url.pathname = "/no/such/page/";

    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = { matcher: "/((?!_next/|img/|media/).*)" };
