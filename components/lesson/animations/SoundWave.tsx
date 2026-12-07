import { AnimationFrame } from "./AnimationFrame";

const COLUMNS = Array.from({ length: 26 }, (_, i) => i);

/** Sound wave: a vibrating tuning fork pushes air particles into compressions and rarefactions that travel outwards. */
export function SoundWave() {
  return (
    <AnimationFrame
      title="How sound travels"
      caption="The vibrating tuning fork pushes and pulls the air next to it. Particles bunch up (compressions) and spread out (rarefactions), and this pattern moves outwards as a sound wave. Each particle only jiggles back and forth; the wave carries the energy forward."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated sound wave of compressions and rarefactions" className="h-auto w-full">
        <style>{`
          .st-anim .sw-col { animation: sw-jiggle 1s ease-in-out infinite; }
          .st-anim .sw-prong { transform-box: fill-box; transform-origin: 50% 100%; animation: sw-buzz .25s ease-in-out infinite alternate; }
          @keyframes sw-jiggle { 0%, 100% { transform: translateX(-9px); } 50% { transform: translateX(9px); } }
          @keyframes sw-buzz { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
        `}</style>
        <rect className="sw-prong" x="30" y="70" width="8" height="80" rx="4" fill="#64748b" />
        <rect className="sw-prong" x="50" y="70" width="8" height="80" rx="4" fill="#64748b" />
        <path d="M34 150 Q44 166 54 150" fill="none" stroke="#64748b" strokeWidth="6" />
        <rect x="41" y="160" width="6" height="50" fill="#64748b" />
        {COLUMNS.map((c) => (
          <g key={c} className="sw-col" style={{ animationDelay: `${-c * 0.08}s` }}>
            {[80, 98, 116, 134, 152].map((y) => (
              <circle key={y} cx={84 + c * 12} cy={y + (c % 2) * 6} r="3" fill="#2563eb" />
            ))}
          </g>
        ))}
        <text x="80" y="50" fontSize="12" fill="#0f172a">Particles bunch up and spread out as the wave moves →</text>
        <text x="20" y="232" fontSize="12" fill="#0f172a">Vibrating tuning fork</text>
        <text x="120" y="200" fontSize="12" fill="#1d4ed8">Bunched: compression · Spread: rarefaction</text>
      </svg>
    </AnimationFrame>
  );
}
