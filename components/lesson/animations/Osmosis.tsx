import { AnimationFrame } from "./AnimationFrame";

/** Osmosis: water moves through a cell membrane, so a cell swells in pure water and shrinks in salty water. */
export function Osmosis() {
  return (
    <AnimationFrame
      title="Osmosis"
      caption="A cell membrane lets water through. In pure water, water moves into the cell and it swells. In very salty water, water moves out and the cell shrinks. Water always moves towards the side with more dissolved substance."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of osmosis in two cells" className="h-auto w-full">
        <style>{`
          .st-anim .os-swell { transform-box: fill-box; transform-origin: center; animation: os-swell 6s ease-in-out infinite; }
          .st-anim .os-shrink { transform-box: fill-box; transform-origin: center; animation: os-shrink 6s ease-in-out infinite; }
          .st-anim .os-in { animation: os-in 1.5s linear infinite; }
          .st-anim .os-out { animation: os-out 1.5s linear infinite; }
          @keyframes os-swell { 0%, 10% { transform: scale(.85); } 70%, 100% { transform: scale(1.12); } }
          @keyframes os-shrink { 0%, 10% { transform: scale(1); } 70%, 100% { transform: scale(.72); } }
          @keyframes os-in { from { transform: translate(var(--x), var(--y)); opacity: 1; } to { transform: translate(0, 0); opacity: 0; } }
          @keyframes os-out { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(var(--x), var(--y)); opacity: 0; } }
        `}</style>
        <rect x="10" y="30" width="190" height="180" rx="12" fill="#e0f2fe" />
        <rect x="220" y="30" width="190" height="180" rx="12" fill="#fef3c7" />
        <ellipse className="os-swell" cx="105" cy="120" rx="52" ry="44" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
        <circle cx="105" cy="120" r="10" fill="#4d7c0f" opacity=".7" />
        <ellipse className="os-shrink" cx="315" cy="120" rx="52" ry="44" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
        <circle cx="315" cy="120" r="10" fill="#4d7c0f" opacity=".7" />
        {[[-50, -40], [50, -40], [-55, 40], [55, 40]].map(([x, y], i) => (
          <circle key={`i${i}`} className="os-in" cx={105} cy={120} r="4" fill="#0284c7" style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px`, animationDelay: `${i * 0.35}s` }} />
        ))}
        {[[-50, -40], [50, -40], [-55, 40], [55, 40]].map(([x, y], i) => (
          <circle key={`o${i}`} className="os-out" cx={315} cy={120} r="4" fill="#0284c7" style={{ ["--x" as string]: `${x}px`, ["--y" as string]: `${y}px`, animationDelay: `${i * 0.35}s` }} />
        ))}
        {[[240, 50], [390, 60], [250, 190], [395, 195], [300, 46], [345, 200]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="6" height="6" fill="#fff" stroke="#a16207" />
        ))}
        <text x="20" y="24" fontSize="12" fill="#0369a1">Pure water: cell swells</text>
        <text x="230" y="24" fontSize="12" fill="#a16207">Salty water: cell shrinks</text>
        <text x="40" y="232" fontSize="12" fill="#0f172a">Water moves in</text>
        <text x="260" y="232" fontSize="12" fill="#0f172a">Water moves out</text>
      </svg>
    </AnimationFrame>
  );
}
