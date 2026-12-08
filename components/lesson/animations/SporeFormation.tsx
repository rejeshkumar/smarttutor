import { AnimationFrame } from "./AnimationFrame";

/** Spore formation in bread mould (Rhizopus): sporangia burst and spores grow into new mould. */
export function SporeFormation() {
  const heads = [80, 140, 200];
  return (
    <AnimationFrame
      title="Spores of bread mould"
      caption="Bread mould (Rhizopus) grows as fine threads called hyphae. Round heads called sporangia form at the tips, full of tiny spores. When a sporangium bursts, the spores float away in the air. Each spore that lands on moist food grows into new mould."
    >
      <svg viewBox="0 0 420 230" role="img" aria-label="Animated bread mould releasing spores that grow into new mould" className="h-auto w-full">
        <style>{`
          .st-anim .sp-spore { animation: sp-spore 5s ease-out infinite; }
          .st-anim .sp-new { transform-box: fill-box; transform-origin: 50% 100%; animation: sp-new 5s ease-out infinite; }
          @keyframes sp-spore { 0%, 20% { transform: translate(0, 0); opacity: 0; } 25% { opacity: 1; } 80% { transform: translate(var(--x), var(--y)); opacity: 1; } 90%, 100% { transform: translate(var(--x), var(--y)); opacity: 0; } }
          @keyframes sp-new { 0%, 75% { transform: scaleY(0); } 95%, 100% { transform: scaleY(1); } }
        `}</style>
        <rect x="0" y="0" width="420" height="230" fill="#f8fafc" />
        <rect x="10" y="180" width="400" height="40" rx="10" fill="#fcd9a6" stroke="#b45309" />
        <text x="22" y="206" fontSize="12" fill="#78350f">Bread</text>
        <path d="M40 180 q40 -10 200 0" stroke="#64748b" strokeWidth="2" fill="none" />
        {heads.map((x) => (
          <g key={x}>
            <path d={`M${x} 180 v-90`} stroke="#64748b" strokeWidth="2" />
            <circle cx={x} cy="84" r="12" fill="#334155" />
          </g>
        ))}
        {heads.flatMap((x, h) =>
          [[90, -40], [150, -20], [200, 10], [170, -50], [120, 30]].map(([dx, dy], i) => (
            <circle
              key={`${h}-${i}`}
              className="sp-spore"
              cx={x}
              cy="84"
              r="2.5"
              fill="#0f172a"
              opacity="0"
              style={{ ["--x" as string]: `${dx + (2 - h) * 40}px`, ["--y" as string]: `${dy}px`, animationDelay: `${h * 0.25}s` }}
            />
          )),
        )}
        {[330, 365, 395].map((x) => (
          <path key={x} className="sp-new" d={`M${x} 180 v-30 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0`} stroke="#64748b" strokeWidth="2" fill="#94a3b8" />
        ))}
        <text x="14" y="24" fontSize="12" fill="#0f172a">Sporangium bursts, spores float away</text>
        <text x="96" y="140" fontSize="11" fill="#475569">hyphae</text>
        <text x="310" y="136" fontSize="11" fill="#334155">new mould grows</text>
      </svg>
    </AnimationFrame>
  );
}
