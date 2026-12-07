import { AnimationFrame } from "./AnimationFrame";

/** Evaporation: salt water heated in a dish; the water leaves as vapour and salt is left behind. */
export function Evaporation() {
  return (
    <AnimationFrame
      title="Evaporation"
      caption="Salt water is heated in a china dish. The water turns into vapour and escapes into the air, so the level drops. The salt cannot evaporate, so it is left behind in the dish as white crystals."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of evaporation" className="h-auto w-full">
        <style>{`
          .st-anim .ev-level { transform-box: fill-box; transform-origin: 50% 100%; animation: ev-shrink 9s ease-in infinite; }
          .st-anim .ev-wisp { animation: st-rise 2.4s ease-out infinite; }
          .st-anim .ev-salt { animation: ev-salt 9s ease-in infinite; }
          @keyframes ev-shrink { 0% { transform: scaleY(1); } 85%, 100% { transform: scaleY(.08); } }
          @keyframes ev-salt { 0%, 55% { opacity: 0; } 85%, 100% { opacity: 1; } }
        `}</style>
        {/* tripod, burner, flame */}
        <path d="M150 168 L270 168 M160 168 L146 230 M260 168 L274 230" stroke="#475569" strokeWidth="4" />
        <rect x="192" y="222" width="36" height="14" rx="3" fill="#64748b" />
        <path className="flame" d="M210 184 C200 198 200 212 210 220 C220 212 220 198 210 184 Z" fill="#f97316" />
        <path className="flame" d="M210 196 C205 204 205 212 210 217 C215 212 215 204 210 196 Z" fill="#fde047" />
        {/* dish with salt water */}
        <path d="M140 120 Q210 196 280 120 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <path className="ev-level" d="M150 130 Q210 184 270 130 Z" fill="#7dd3fc" opacity=".75" />
        <g className="ev-salt" fill="#ffffff" stroke="#94a3b8" strokeWidth=".8">
          <rect x="196" y="148" width="6" height="6" /><rect x="206" y="151" width="6" height="6" /><rect x="216" y="147" width="6" height="6" />
          <rect x="186" y="145" width="5" height="5" /><rect x="226" y="144" width="5" height="5" />
        </g>
        {/* vapour */}
        {[175, 210, 245].map((x, i) => (
          <path
            key={x}
            className="ev-wisp"
            d={`M${x} 112 q-8 -12 0 -24 q8 -12 0 -24`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ animationDelay: `${i * 0.8}s` }}
          />
        ))}
        {/* labels */}
        <text x="270" y="60" fontSize="12" fill="#0f172a">Water vapour escapes</text>
        <text x="20" y="132" fontSize="12" fill="#0369a1">Salt water</text>
        <text x="292" y="150" fontSize="12" fill="#0f172a">Salt is left behind</text>
        <text x="236" y="214" fontSize="12" fill="#9a3412">Heat</text>
      </svg>
    </AnimationFrame>
  );
}
