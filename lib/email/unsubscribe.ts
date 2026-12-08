import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

function secret() {
  const s = process.env.EMAIL_LINK_SECRET ?? process.env.CRON_SECRET;
  if (!s) throw new Error("EMAIL_LINK_SECRET or CRON_SECRET must be set to make unsubscribe links.");
  return s;
}

/** Which emails a link stops: the weekly summary or admin reminders (nudges). */
export type EmailList = "weekly" | "nudges";

export function unsubscribeToken(familyId: string, list: EmailList = "weekly") {
  const purpose = list === "weekly" ? "unsubscribe" : `unsubscribe-${list}`;
  return createHmac("sha256", secret()).update(`${purpose}:${familyId}`).digest("base64url");
}

export function verifyUnsubscribeToken(familyId: string, token: string, list: EmailList = "weekly") {
  const expected = Buffer.from(unsubscribeToken(familyId, list));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function unsubscribeUrl(siteUrl: string, familyId: string, list: EmailList = "weekly") {
  const l = list === "weekly" ? "" : `&l=${list}`;
  return `${siteUrl}/unsubscribe?f=${familyId}&t=${unsubscribeToken(familyId, list)}${l}`;
}
