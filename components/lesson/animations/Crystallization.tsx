import { AnimationFrame } from "./AnimationFrame";

const CRYSTALS = [
  { x: 150, y: 214, s: 1 },
  { x: 182, y: 220, s: 0.8 },
  { x: 214, y: 212, s: 1.15 },
  { x: 246, y: 219, s: 0.9 },
  { x: 274, y: 214, s: 1 },
];

/** Crystallization: a hot saturated solution cools slowly and pure crystals grow. */
export function Crystallization() {
  return (
    <AnimationFrame
      title="Crystallization"
      caption="A hot, saturated copper sulfate solution is left to cool slowly. Cold water can hold less dissolved solid, so the extra solute comes out as pure, regular crystals. The impurities stay dissolved in the liquid."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of crystallization" className="h-auto w-full">
        <style>{`
          .st-anim .cr-mercury { transform-box: fill-box; transform-origin: 50% 100%; animation: cr-cool 9s ease-out infinite; }
          .st-anim .cr-crystal { transform-box: fill-box; transform-origin: 50% 100%; animation: cr-grow 9s ease-out infinite; }
          .st-anim .cr-heatwave { animation: st-rise 2s ease-out infinite; }
          .st-anim .cr-tint { animation: cr-fade 9s ease-out infinite; }
          @keyframes cr-cool { 0% { transform: scaleY(1.9); } 70%, 100% { transform: scaleY(1); } }
          @keyframes cr-grow { 0%, 25% { transform: scale(0); } 90%, 100% { transform: scale(1); } }
          @keyframes cr-fade { 0% { opacity: .85; } 90%, 100% { opacity: .45; } }
        `}</style>
        {/* beaker and solution */}
        <path d="M120 90 L126 236 L300 236 L306 90" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect className="cr-tint" x="127" y="120" width="172" height="115" fill="#3b82f6" opacity=".45" />
        {/* impurities stay dissolved */}
        <g fill="#a16207">
          <circle cx="160" cy="160" r="2" /><circle cx="236" cy="150" r="2" /><circle cx="270" cy="176" r="2" /><circle cx="196" cy="186" r="2" />
        </g>
        {/* heat leaving */}
        {[170, 214, 258].map((x, i) => (
          <path key={x} className="cr-heatwave" d={`M${x} 110 q-6 -10 0 -20 q6 -10 0 -20`} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" style={{ animationDelay: `${i * 0.6}s` }} />
        ))}
        {/* crystals */}
        {CRYSTALS.map((c, i) => (
          <path
            key={i}
            className="cr-crystal"
            d={`M${c.x} ${c.y} l${10 * c.s} ${-14 * c.s} l${10 * c.s} ${14 * c.s} l${-10 * c.s} ${14 * c.s} z`}
            fill="#1d4ed8"
            stroke="#1e3a8a"
            style={{ animationDelay: `${i * 0.25}s` }}
          />
        ))}
        {/* thermometer */}
        <rect x="340" y="60" width="14" height="150" rx="7" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <circle cx="347" cy="214" r="11" fill="#ef4444" stroke="#334155" strokeWidth="2" />
        <rect className="cr-mercury" x="343" y="150" width="8" height="58" fill="#ef4444" />
        {/* labels */}
        <text x="10" y="132" fontSize="12" fill="#1e3a8a">Hot saturated</text>
        <text x="10" y="146" fontSize="12" fill="#1e3a8a">solution</text>
        <text x="10" y="176" fontSize="12" fill="#a16207">Impurities stay</text>
        <text x="10" y="190" fontSize="12" fill="#a16207">dissolved</text>
        <text x="10" y="216" fontSize="12" fill="#1e3a8a">Pure crystals</text>
        <text x="10" y="230" fontSize="12" fill="#1e3a8a">form</text>
        <text x="322" y="48" fontSize="12" fill="#0f172a">Cools slowly</text>
        <text x="10" y="100" fontSize="12" fill="#9a3412">Heat leaves ↑</text>
      </svg>
    </AnimationFrame>
  );
}
