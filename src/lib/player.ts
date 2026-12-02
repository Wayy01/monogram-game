export const PLAYER_COOKIE = "gg_player";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidPlayerId(id: string | undefined | null): id is string {
  return typeof id === "string" && UUID_RE.test(id);
}

/** Cookie settings for the anonymous player id (set in `src/proxy.ts`, or by restoring a recovery code). */
export function playerCookieOptions(secure: boolean) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge: 60 * 60 * 24 * 400 };
}

/**
 * Behind a TLS-terminating proxy (tailscale serve, nginx…) the original
 * scheme arrives in x-forwarded-proto. Only mark the cookie Secure when the
 * browser really is on HTTPS, otherwise plain-HTTP deployments lose it.
 */
export function isHttps(forwardedProto: string | null, fallbackProtocol: string): boolean {
  const proto = forwardedProto?.split(",")[0]?.trim() || fallbackProtocol.replace(":", "");
  return proto === "https";
}
