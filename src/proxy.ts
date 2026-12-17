import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { sessionFlagCookieName } from "@/lib/session/cookies";

const loggedOutOnlyPaths = new Set(["/login", "/signup"]);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(sessionFlagCookieName);

  if (loggedOutOnlyPaths.has(pathname)) {
    return hasSession
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/signup",
    "/sell/:path*",
    "/my-products/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/sales/:path*",
    "/notifications/:path*",
    "/chats/:path*",
    "/account/:path*",
    "/wishlist/:path*",
  ],
};
