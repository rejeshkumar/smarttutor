import { AnimationFrame } from "./AnimationFrame";

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  x: 140 + ((i * 37) % 140),
  y: 140 + ((i * 53) % 85),
  d: (i % 6) * 0.4,
}));

/** Dissolving: sugar grains fall into water, break into tiny particles and spread out evenly. */
export function Dissolving() {
  return (
    <AnimationFrame
      title="Dissolving"
      caption="Sugar grains drop into water and seem to disappear. They break up into particles far too small to see, which spread out evenly between the water particles. This makes a solution: the same all the way through."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of sugar dissolving in water" className="h-auto w-full">
        <style>{`
          .st-anim .ds-grain { animation: ds-fall 3s ease-in infinite; }
          .st-anim .ds-particle { animation: ds-wander 3s ease-in-out infinite alternate; }
          @keyframes ds-fall { 0% { transform: translateY(0); opacity: 1; } 55% { transform: translateY(80px); opacity: 1; } 75%, 100% { transform: translateY(96px); opacity: 0; } }
          @keyframes ds-wander { 0% { transform: translate(0, 0); } 50% { transform: translate(6px, -5px); } 100% { transform: translate(-5px, 4px); } }
        `}</style>
        {/* spoon */}
        <path d="M120 40 L190 56" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="204" cy="60" rx="20" ry="9" fill="#cbd5e1" />
        {/* falling grains */}
        {[196, 206, 214, 200, 210].map((x, i) => (
          <rect key={i} className="ds-grain" x={x} y="66" width="6" height="6" fill="#fff" stroke="#94a3b8" style={{ animationDelay: `${i * 0.5}s` }} />
        ))}
        {/* beaker and water */}
        <path d="M126 100 L130 236 L290 236 L294 100" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect x="131" y="128" width="158" height="107" fill="#bae6fd" opacity=".6" />
        {PARTICLES.map((p, i) => (
          <circle key={i} className="ds-particle" cx={p.x} cy={p.y} r="2.2" fill="#f8fafc" stroke="#64748b" strokeWidth=".6" style={{ animationDelay: `${p.d}s` }} />
        ))}
        {/* labels */}
        <text x="20" y="34" fontSize="12" fill="#0f172a">Sugar</text>
        <text x="304" y="140" fontSize="12" fill="#0f172a">Breaks into tiny</text>
        <text x="304" y="154" fontSize="12" fill="#0f172a">particles…</text>
        <text x="304" y="196" fontSize="12" fill="#0369a1">…that spread out</text>
        <text x="304" y="210" fontSize="12" fill="#0369a1">evenly in water</text>
      </svg>
    </AnimationFrame>
  );
}
