import { createHmac, timingSafeEqual } from "node:crypto";

// Verifies a request sent by the CRM: HMAC-SHA256 of "<timestamp>.<raw body>" with this
// site's own CRM key. Requests older than 5 minutes are refused.
export function isSignedByCrm(rawBody: string, timestamp: string | null, signature: string | null): boolean {
  const key = process.env.CRM_SITE_KEY;
  if (!key || !timestamp || !signature) return false;
  if (!(Math.abs(Date.now() - Number(timestamp)) < 5 * 60 * 1000)) return false;
  const expected = Buffer.from(createHmac("sha256", key).update(`${timestamp}.${rawBody}`).digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
