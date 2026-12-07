import { AnimationFrame } from "./AnimationFrame";

const RAYS = [
  { y: 60, bend: 0 }, { y: 85, bend: 0 }, { y: 112, bend: -40 }, { y: 125, bend: 999 }, { y: 138, bend: 40 }, { y: 165, bend: 0 }, { y: 190, bend: 0 },
];

/** Rutherford's gold foil experiment: most alpha particles pass straight through; a few bounce off the tiny nucleus. */
export function GoldFoil() {
  return (
    <AnimationFrame
      title="Rutherford's gold foil experiment"
      caption="Alpha particles were fired at a very thin gold foil. Most went straight through, so an atom is mostly empty space. A few were deflected, and a very few bounced straight back, so all the positive charge and mass must be packed into a tiny, dense nucleus."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of Rutherford's gold foil experiment" className="h-auto w-full">
        <style>{`
          .st-anim .gf-ray { stroke-dasharray: 8 300; animation: gf-shoot 2.4s linear infinite; }
          @keyframes gf-shoot { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -340; } }
        `}</style>
        <rect x="10" y="100" width="40" height="50" rx="4" fill="#475569" />
        <rect x="208" y="30" width="6" height="190" fill="#facc15" />
        {[60, 125, 190].map((y) => (
          <g key={y}>
            <circle cx="211" cy={y} r="22" fill="none" stroke="#fde68a" strokeDasharray="3 3" />
            <circle cx="211" cy={y} r="3" fill="#dc2626" />
          </g>
        ))}
        {RAYS.map((r, i) => {
          const d =
            r.bend === 999
              ? `M50 ${r.y} L205 ${r.y} L60 ${r.y + 6}`
              : r.bend === 0
                ? `M50 ${r.y} L400 ${r.y}`
                : `M50 ${r.y} L205 ${r.y} L400 ${r.y + r.bend * 2}`;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="#cbd5e1" strokeWidth="1" />
              <path className="gf-ray" d={d} fill="none" stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" style={{ animationDelay: `${i * 0.3}s` }} />
            </g>
          );
        })}
        <text x="6" y="172" fontSize="12" fill="#0f172a">Alpha source</text>
        <text x="190" y="242" fontSize="12" fill="#a16207">Gold foil</text>
        <text x="300" y="50" fontSize="12" fill="#0f172a">Most pass straight</text>
        <text x="300" y="64" fontSize="12" fill="#0f172a">through</text>
        <text x="60" y="30" fontSize="12" fill="#dc2626">A few bounce off</text>
        <text x="60" y="44" fontSize="12" fill="#dc2626">the tiny nucleus</text>
      </svg>
    </AnimationFrame>
  );
}
