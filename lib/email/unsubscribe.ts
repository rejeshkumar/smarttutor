import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

function secret() {
  const s = process.env.EMAIL_LINK_SECRET ?? process.env.CRON_SECRET;
  if (!s) throw new Error("EMAIL_LINK_SECRET or CRON_SECRET must be set to make unsubscribe links.");
  return s;
}

export function unsubscribeToken(familyId: string) {
  return createHmac("sha256", secret()).update(`unsubscribe:${familyId}`).digest("base64url");
}

export function verifyUnsubscribeToken(familyId: string, token: string) {
  const expected = Buffer.from(unsubscribeToken(familyId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function unsubscribeUrl(siteUrl: string, familyId: string) {
  return `${siteUrl}/unsubscribe?f=${familyId}&t=${unsubscribeToken(familyId)}`;
}
