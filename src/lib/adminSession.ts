// Signed, stateless admin session token. Uses only Web Crypto so it works in
// both the proxy and route handlers.
export type AdminRole = "admin" | "owner";

export interface AdminSession {
  email: string;
  role: AdminRole;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = SESSION_TTL_MS / 1000;

const encoder = new TextEncoder();

function toB64Url(bytes: Uint8Array): string {
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const bin = atob(padded);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function createSessionToken(session: AdminSession, secret: string): Promise<string> {
  const payload = toB64Url(
    encoder.encode(JSON.stringify({ e: session.email, r: session.role, x: Date.now() + SESSION_TTL_MS })),
  );
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(payload));
  return `${payload}.${toB64Url(new Uint8Array(sig))}`;
}

// Accepts the new signed token, and the old shared-secret cookie value as a
// full-access "admin" so existing logins keep working during the transition.
export async function readSessionToken(
  value: string | undefined,
  secret: string | undefined,
): Promise<AdminSession | null> {
  if (!value || !secret) return null;
  if (value === secret) return { email: "legacy", role: "admin" };

  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
      fromB64Url(sig) as BufferSource,
      encoder.encode(payload),
    );
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
    if (typeof data.x !== "number" || data.x < Date.now()) return null;
    if (data.r !== "admin" && data.r !== "owner") return null;
    if (typeof data.e !== "string") return null;
    return { email: data.e, role: data.r };
  } catch {
    return null;
  }
}

// One-time-style login token minted by the CRM (signed with the site's CRM key).
// Format: base64url(JSON {x: expiryMs}) + "." + base64url(HMAC-SHA256). Lives ~60s.
export async function verifySsoToken(token: string | null, key: string | undefined): Promise<boolean> {
  if (!token || !key) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  try {
    const ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(key),
      fromB64Url(sig) as BufferSource,
      encoder.encode(payload),
    );
    if (!ok) return false;
    const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
    return data.v === "sso" && typeof data.x === "number" && data.x > Date.now() && data.x < Date.now() + 5 * 60 * 1000;
  } catch {
    return false;
  }
}
