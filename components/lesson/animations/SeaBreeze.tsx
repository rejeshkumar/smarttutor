import { AnimationFrame } from "./AnimationFrame";

/** Sea breeze: land heats faster by day, warm air rises over it and cooler sea air flows in to replace it. */
export function SeaBreeze() {
  return (
    <AnimationFrame
      title="Sea breeze (convection)"
      caption="By day, land heats up faster than the sea. Warm air over the land rises, leaving lower pressure, and cooler air from over the sea flows in to replace it: a sea breeze. At night the land cools faster and the flow reverses (land breeze). Mountain and valley breezes work the same way."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated sea breeze convection loop" className="h-auto w-full">
        <style>{`
          .st-anim .sb2-loop { stroke-dasharray: 10 12; animation: st-flow 1.4s linear infinite; }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f0f9ff" />
        <circle cx="380" cy="34" r="18" fill="#facc15" />
        <rect x="0" y="190" width="210" height="60" fill="#38bdf8" />
        <rect x="210" y="180" width="210" height="70" fill="#d97706" opacity=".75" />
        <path className="sb2-loop" d="M310 170 L310 70 Q310 50 290 50 L120 50 Q100 50 100 70 L100 150 Q100 170 120 170 L280 170" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />
        <path d="M270 162 l14 8 l-14 8 z" fill="#2563eb" />
        <path d="M302 84 l8 -14 l8 14 z" fill="#dc2626" />
        <text x="320" y="120" fontSize="12" fill="#b91c1c">Warm air rises</text>
        <text x="320" y="134" fontSize="12" fill="#b91c1c">over hot land</text>
        <text x="30" y="120" fontSize="12" fill="#0f172a">Cool air</text>
        <text x="20" y="134" fontSize="12" fill="#0f172a">sinks</text>
        <text x="130" y="160" fontSize="12" fill="#1d4ed8">Sea breeze blows in →</text>
        <text x="30" y="230" fontSize="12" fill="#0c4a6e">Sea (warms slowly)</text>
        <text x="250" y="230" fontSize="12" fill="#fff">Land (warms fast)</text>
      </svg>
    </AnimationFrame>
  );
}
