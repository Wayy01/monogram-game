import { NextResponse, type NextRequest } from "next/server";

import { isValidPlayerId, PLAYER_COOKIE } from "@/lib/player";

/**
 * Gives every visitor an anonymous player id (httpOnly cookie) so progress
 * can be stored in Postgres without accounts. The id is also forwarded on the
 * current request so server components can read it on the very first visit.
 */
export function proxy(request: NextRequest) {
  if (isValidPlayerId(request.cookies.get(PLAYER_COOKIE)?.value)) return NextResponse.next();

  const id = crypto.randomUUID();
  request.cookies.set(PLAYER_COOKIE, id);
  const response = NextResponse.next({ request: { headers: request.headers } });
  // Behind a TLS-terminating proxy (tailscale serve, nginx…) the original
  // scheme arrives in x-forwarded-proto. Only mark the cookie Secure when the
  // browser really is on HTTPS, otherwise plain-HTTP deployments lose it.
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? request.nextUrl.protocol.replace(":", "");
  response.cookies.set(PLAYER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|webp|ico|txt)$).*)"],
};
