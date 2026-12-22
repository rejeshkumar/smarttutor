/** Parent PIN rules shared by the server, the forms and the tests. */

export const PIN_LENGTH = 4;
/** How long Parent view stays open after the last visit. The database decides; this is for wording. */
export const OPEN_MINUTES = 10;

export type GateState = { available: boolean; hasPin: boolean; open: boolean };

export function readGate(data: unknown): GateState {
  const d = (data ?? {}) as { has_pin?: unknown; open?: unknown };
  return { available: true, hasPin: d.has_pin === true, open: d.open === true };
}

export const isLocked = (g: GateState) => g.hasPin && !g.open;

export const pinOk = (pin: string) => /^[0-9]{4}$/.test(pin);

/** PINs a child would try first. */
export function pinTooEasy(pin: string): boolean {
  return /^(\d)\1{3}$/.test(pin) || "0123456789".includes(pin) || "9876543210".includes(pin);
}

/** Where to go after unlocking: only the parent pages, never an address from outside. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && /^\/parent(\/settings|\/consent)?(\?child=[0-9a-f-]{36})?$/.test(next) ? next : "/parent";
}

export function missMessage(status: string, left: number | null): string {
  const tries = left === null ? "" : ` ${left} ${left === 1 ? "try" : "tries"} left.`;
  switch (status) {
    case "wrong_pin":
      return `That PIN isn't right.${tries}`;
    case "wrong_password":
      return `That isn't your SmartTutor password.${tries}`;
    case "locked":
      return "Too many wrong tries. Try again in 15 minutes.";
    case "bad_pin":
      return "Choose a PIN of 4 numbers.";
    default:
      return "Something went wrong. Try again.";
  }
}
