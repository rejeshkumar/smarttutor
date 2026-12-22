import { cookies } from "next/headers";
import { OPEN_MINUTES, type GateState } from "@/lib/parent/pin";
import { askPinLater } from "./unlock/actions";
import { NewPinForm, RemovePinForm } from "./unlock/forms";

const summary = "flex min-h-11 cursor-pointer items-center font-semibold text-brand-700";

/** Suggests a PIN on Parent view until there is one, or the parent says "Not now". */
export async function PinPrompt({ gate }: { gate: GateState }) {
  if (!gate.available || gate.hasPin || (await cookies()).has("st-pin-later")) return null;
  return (
    <section aria-labelledby="pin-prompt" className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 id="pin-prompt" className="font-semibold text-slate-900">
        Does your child use this phone too?
      </h2>
      <p className="text-slate-700">Lock Parent view with a 4-number PIN, so only you can see it and change settings.</p>
      <details>
        <summary className={summary}>Set a PIN</summary>
        <div className="pt-3">
          <NewPinForm kind="set" />
        </div>
      </details>
      <form action={askPinLater}>
        <button className="min-h-11 text-slate-600 underline">Not now</button>
      </form>
    </section>
  );
}

export function PinSettings({ gate }: { gate: GateState }) {
  if (!gate.available) return null;
  return (
    <section id="pin" aria-labelledby="pin-title" className="flex scroll-mt-20 flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 id="pin-title" className="text-lg font-semibold">
        Parent PIN
      </h2>
      <p className="text-sm text-slate-600">
        {gate.hasPin
          ? `On. Parent view asks for your PIN after ${OPEN_MINUTES} minutes without use, or when you tap Lock.`
          : "Off. Anyone using this account can open Parent view. A PIN keeps it to you."}
      </p>
      <details>
        <summary className={summary}>{gate.hasPin ? "Change PIN" : "Set a PIN"}</summary>
        <div className="pt-3">
          <NewPinForm kind="set" />
        </div>
      </details>
      {gate.hasPin && (
        <details>
          <summary className={summary}>Remove PIN</summary>
          <div className="pt-3">
            <RemovePinForm />
          </div>
        </details>
      )}
    </section>
  );
}
