/**
 * Recovery codes: 16 characters from Crockford's base32 alphabet (no I, L, O
 * or U, so nothing is ambiguous when read aloud or copied by hand), shown as
 * four groups: `7KQ2-M9XA-P3TD-W4HF`. 80 random bits, so guessing is hopeless.
 */

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const RECOVERY_LENGTH = 16;

export function generateRecoveryCode(): string {
  const bytes = new Uint8Array(RECOVERY_LENGTH);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => ALPHABET[b & 31]).join("");
}

/**
 * Accepts what people actually type: any case, spaces or dashes, and the
 * look-alikes Crockford base32 forgives (I/L → 1, O → 0). Returns the bare
 * 16-character code, or null if it can't be one.
 */
export function normalizeRecoveryCode(input: string): string | null {
  const bare = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");
  if (bare.length !== RECOVERY_LENGTH) return null;
  return [...bare].every((ch) => ALPHABET.includes(ch)) ? bare : null;
}

export function formatRecoveryCode(code: string): string {
  return code.match(/.{1,4}/g)?.join("-") ?? code;
}
