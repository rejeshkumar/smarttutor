import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

function Chromo({ x, y, color }: { x: number; y: number; color: string }) {
  return <rect x={x - 3} y={y - 10} width="6" height="20" rx="3" fill={color} />;
}

/** Meiosis: one cell divides twice to make four cells, each with half the chromosomes, all different. */
export function Meiosis() {
  return (
    <AnimationFrame
      title="Meiosis: making sex cells"
      caption="Meiosis happens when gametes (sperm, egg, pollen, ovule) are made. One cell divides twice, giving four cells. Each new cell has half the number of chromosomes, and the mix of chromosomes is different in each, which is why children are not exact copies of their parents."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated meiosis: one cell with four chromosomes becomes four cells with two each" className="h-auto w-full">
        <style>{`
          .st-anim .me-1 { animation: me-1 9s infinite; }
          .st-anim .me-2 { animation: me-2 9s infinite; }
          .st-anim .me-3 { animation: me-3 9s infinite; }
          .st-anim .me-a1 { animation: me-a1 9s infinite; }
          .st-anim .me-a2 { animation: me-a2 9s infinite; }
          ${stage("me-1", 0)}
          ${stage("me-a1", 25)}
          ${stage("me-2", 30)}
          ${stage("me-a2", 55)}
          ${stage("me-3", 60)}
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#fdf4ff" />
        <g className="me-1">
          <circle cx="60" cy="120" r="44" fill="#fae8ff" stroke="#a21caf" strokeWidth="3" />
          <Chromo x={44} y={110} color="#2563eb" /><Chromo x={54} y={110} color="#93c5fd" />
          <Chromo x={68} y={132} color="#dc2626" /><Chromo x={78} y={132} color="#fca5a5" />
          <text x="22" y="190" fontSize="12" fill="#701a75">1 cell, 4 chromosomes</text>
          <text x="22" y="204" fontSize="11" fill="#86198f">(2 pairs)</text>
        </g>
        <text className="me-a1" x="112" y="126" fontSize="22" fill="#a21caf">→</text>
        <g className="me-2">
          <circle cx="178" cy="78" r="32" fill="#fae8ff" stroke="#a21caf" strokeWidth="3" />
          <Chromo x={170} y={78} color="#2563eb" /><Chromo x={186} y={78} color="#fca5a5" />
          <circle cx="178" cy="162" r="32" fill="#fae8ff" stroke="#a21caf" strokeWidth="3" />
          <Chromo x={170} y={162} color="#93c5fd" /><Chromo x={186} y={162} color="#dc2626" />
          <text x="140" y="222" fontSize="12" fill="#701a75">1st division</text>
        </g>
        <text className="me-a2" x="222" y="126" fontSize="22" fill="#a21caf">→</text>
        <g className="me-3">
          {[[290, 44, "#2563eb", "#fca5a5"], [290, 100, "#2563eb", "#fca5a5"], [290, 150, "#93c5fd", "#dc2626"], [290, 206, "#93c5fd", "#dc2626"]].map(([x, y, a, b], i) => (
            <g key={i}>
              <circle cx={x as number} cy={y as number} r="24" fill="#fae8ff" stroke="#a21caf" strokeWidth="3" />
              <Chromo x={(x as number) - 6} y={y as number} color={a as string} />
              <Chromo x={(x as number) + 6} y={y as number} color={b as string} />
            </g>
          ))}
          <text x="322" y="110" fontSize="12" fill="#701a75">4 cells</text>
          <text x="322" y="126" fontSize="12" fill="#701a75">2 chromosomes</text>
          <text x="322" y="142" fontSize="12" fill="#701a75">each: half</text>
        </g>
      </svg>
    </AnimationFrame>
  );
}
