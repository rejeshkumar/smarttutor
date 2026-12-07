import { AnimationFrame } from "./AnimationFrame";

/** Sublimation: camphor turns straight into vapour and forms a solid again on a cool funnel; salt stays. */
export function Sublimation() {
  return (
    <AnimationFrame
      title="Sublimation"
      caption="A mixture of salt and camphor is heated in a dish under an upside-down funnel. Camphor turns straight from solid to vapour without melting. The vapour cools on the funnel and turns back into solid there. The salt stays in the dish."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of sublimation" className="h-auto w-full">
        <style>{`
          .st-anim .sb-puff { animation: sb-up 2.4s ease-out infinite; }
          .st-anim .sb-deposit { animation: sb-form 9s ease-out infinite; }
          .st-anim .sb-camphor { animation: sb-go 9s ease-in infinite; }
          @keyframes sb-up { 0% { transform: translateY(0); opacity: 0; } 25% { opacity: .9; } 100% { transform: translateY(-50px); opacity: 0; } }
          @keyframes sb-form { 0%, 15% { opacity: 0; } 85%, 100% { opacity: 1; } }
          @keyframes sb-go { 0% { opacity: 1; } 85%, 100% { opacity: 0; } }
        `}</style>
        {/* burner and flame */}
        <path d="M150 178 L270 178 M160 178 L146 236 M260 178 L274 236" stroke="#475569" strokeWidth="4" />
        <rect x="192" y="226" width="36" height="12" rx="3" fill="#64748b" />
        <path className="flame" d="M210 192 C201 204 201 216 210 224 C219 216 219 204 210 192 Z" fill="#f97316" />
        {/* dish with salt and camphor */}
        <path d="M140 150 Q210 196 280 150 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <g fill="#e2e8f0" stroke="#94a3b8" strokeWidth=".8">
          <rect x="182" y="160" width="6" height="6" /><rect x="222" y="162" width="6" height="6" /><rect x="202" y="166" width="6" height="6" />
        </g>
        <g className="sb-camphor" fill="#ffffff" stroke="#cbd5e1">
          <circle cx="194" cy="160" r="5" /><circle cx="212" cy="158" r="5" /><circle cx="230" cy="158" r="4" />
        </g>
        {/* vapour rising */}
        {[192, 210, 228].map((x, i) => (
          <circle key={x} className="sb-puff" cx={x} cy="148" r="4" fill="#cbd5e1" style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
        {/* inverted funnel with cotton plug */}
        <path d="M150 148 L270 148 L218 74 L202 74 Z" fill="none" stroke="#334155" strokeWidth="2" />
        <rect x="203" y="40" width="14" height="34" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <circle cx="210" cy="38" r="7" fill="#fafaf9" stroke="#a8a29e" />
        <g className="sb-deposit" fill="#ffffff" stroke="#94a3b8" strokeWidth=".8">
          <circle cx="174" cy="132" r="3" /><circle cx="184" cy="118" r="3" /><circle cx="194" cy="104" r="3" /><circle cx="200" cy="90" r="3" />
          <circle cx="246" cy="132" r="3" /><circle cx="236" cy="118" r="3" /><circle cx="226" cy="104" r="3" /><circle cx="220" cy="90" r="3" />
        </g>
        {/* labels */}
        <text x="20" y="172" fontSize="12" fill="#0f172a">Salt + camphor</text>
        <text x="282" y="100" fontSize="12" fill="#0f172a">Solid camphor forms</text>
        <text x="282" y="114" fontSize="12" fill="#0f172a">on the cool funnel</text>
        <text x="20" y="126" fontSize="12" fill="#475569">Camphor vapour</text>
        <text x="236" y="38" fontSize="12" fill="#0f172a">Cotton plug</text>
        <text x="292" y="176" fontSize="12" fill="#475569">Salt stays in dish</text>
      </svg>
    </AnimationFrame>
  );
}
