import { NextResponse, type NextRequest } from "next/server";

import { isHttps, isValidPlayerId, PLAYER_COOKIE, playerCookieOptions } from "@/lib/player";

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
  response.cookies.set(PLAYER_COOKIE, id, playerCookieOptions(isHttps(request.headers.get("x-forwarded-proto"), request.nextUrl.protocol)));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|webp|ico|txt)$).*)"],
};
