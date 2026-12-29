/**
 * Who runs SmartTutor, for the Privacy Policy and Terms. Set these in Vercel before launch:
 *
 * - LEGAL_ENTITY_NAME: the registered business, e.g. "SmartTutor Learning LLP"
 * - PRIVACY_CONTACT_EMAIL: where parents write about their data (the grievance officer)
 * - LEGAL_ENTITY_ADDRESS: postal address for legal notices (optional)
 *
 * Flip LEGAL_REVIEWED to true only after a lawyer has checked the text of both pages and the
 * consent notice in lib/parent/consent.ts. Until then both pages say they are drafts.
 */
export const LEGAL_REVIEWED = false;

/** Date the policy text last changed in substance. */
export const LEGAL_UPDATED = "12 December 2026";

export function legalContact() {
  return {
    entity: process.env.LEGAL_ENTITY_NAME?.trim() || "the SmartTutor team",
    email: process.env.PRIVACY_CONTACT_EMAIL?.trim() || null,
    address: process.env.LEGAL_ENTITY_ADDRESS?.trim() || null,
  };
}
