import { AnimationFrame } from "./AnimationFrame";

/** Distillation: a mixture boils in a flask, vapour cools in the condenser, pure liquid drips out. */
export function Distillation() {
  return (
    <AnimationFrame
      title="Distillation"
      caption="Heat boils the liquid in the flask. Its vapour travels into the condenser, where cold water around the tube turns it back into liquid, which drips into the beaker. The dissolved solid stays behind in the flask."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of distillation" className="h-auto w-full">
        <style>{`
          .st-anim .flame { transform-origin: 80px 220px; animation: st-flicker .5s ease-in-out infinite alternate; }
          .st-anim .bubble { animation: st-rise 1.6s linear infinite; opacity: 0; }
          .st-anim .vapour { stroke-dasharray: 6 10; animation: st-flow 1.2s linear infinite; }
          .st-anim .water { stroke-dasharray: 4 8; animation: st-flow 1.5s linear infinite reverse; }
          .st-anim .drop { animation: st-drop 1.4s ease-in infinite; opacity: 0; }
          .st-anim .collected { transform-origin: 360px 235px; animation: st-fill 9s ease-out infinite; }
          @keyframes st-flicker { from { transform: scaleY(.85); } to { transform: scaleY(1.1); } }
          @keyframes st-rise { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: .9; } 100% { transform: translateY(-34px); opacity: 0; } }
          @keyframes st-flow { to { stroke-dashoffset: -32; } }
          @keyframes st-drop { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(46px); opacity: 0; } }
          @keyframes st-fill { 0% { transform: scaleY(.15); } 90%, 100% { transform: scaleY(1); } }
          .st-paused * { animation-play-state: paused !important; }
          @media (prefers-reduced-motion: reduce) { .st-anim * { animation: none !important; opacity: 1 !important; } }
        `}</style>
        {/* burner and flame */}
        <rect x="62" y="222" width="36" height="14" rx="3" fill="#64748b" />
        <path className="flame" d="M80 186 C70 200 70 214 80 220 C90 214 90 200 80 186 Z" fill="#f97316" />
        <path className="flame" d="M80 198 C75 206 75 214 80 218 C85 214 85 206 80 198 Z" fill="#fde047" />
        {/* flask with liquid */}
        <path d="M70 70 L70 110 C40 120 34 180 80 182 C126 180 120 120 90 110 L90 70 Z" fill="#e0f2fe" stroke="#334155" strokeWidth="2" />
        <path d="M44 150 C40 170 56 181 80 181 C104 181 120 170 116 150 Z" fill="#38bdf8" opacity=".75" />
        <circle className="bubble" cx="66" cy="168" r="3" fill="#fff" style={{ animationDelay: "0s" }} />
        <circle className="bubble" cx="82" cy="172" r="2.5" fill="#fff" style={{ animationDelay: ".5s" }} />
        <circle className="bubble" cx="96" cy="166" r="3" fill="#fff" style={{ animationDelay: "1s" }} />
        {/* vapour path: flask neck to condenser */}
        <path d="M80 70 L80 52 L150 52 L330 132" fill="none" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
        <path className="vapour" d="M80 70 L80 52 L150 52 L330 132" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        {/* condenser jacket with cold water */}
        <path d="M170 50 L330 120 L322 140 L162 70 Z" fill="#bfdbfe" opacity=".6" stroke="#1d4ed8" strokeWidth="1.5" />
        <path className="water" d="M168 62 L326 130" fill="none" stroke="#2563eb" strokeWidth="2" />
        <text x="236" y="70" fontSize="11" fill="#1e3a8a" transform="rotate(24 236 70)">cold water</text>
        {/* drops into beaker */}
        <circle className="drop" cx="334" cy="140" r="3" fill="#0ea5e9" style={{ animationDelay: "0s" }} />
        <circle className="drop" cx="334" cy="140" r="3" fill="#0ea5e9" style={{ animationDelay: ".7s" }} />
        {/* beaker */}
        <path d="M318 170 L322 236 L398 236 L402 170" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect className="collected" x="323" y="200" width="74" height="35" fill="#38bdf8" opacity=".75" />
        {/* labels */}
        <text x="20" y="64" fontSize="12" fill="#0f172a">Mixture</text>
        <text x="106" y="210" fontSize="12" fill="#9a3412">Heat</text>
        <text x="196" y="40" fontSize="12" fill="#0f172a">Vapour</text>
        <text x="232" y="128" fontSize="12" fill="#0f172a">Condenser</text>
        <text x="328" y="160" fontSize="12" fill="#0f172a">Pure liquid</text>
      </svg>
    </AnimationFrame>
  );
}
