/**
 * The one SmartTutor plan, shown on /pricing and the home page. Change the price here.
 * No payments are taken yet: during the pilot everything is free (PILOT_FREE).
 */
export const PLAN = {
  monthlyRupees: 199,
  /** Free days for a new family once payments start. */
  trialDays: 14,
} as const;

/** While true, the pricing page says SmartTutor is free during the pilot. */
export const PILOT_FREE = true;

export function rupees(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}
