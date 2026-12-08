import { AnimationFrame } from "./AnimationFrame";

/** Momentum: Newton's cradle passes momentum through the balls; p = m × v is conserved in the collision. */
export function NewtonsCradle() {
  const xs = [150, 180, 210, 240, 270];
  return (
    <AnimationFrame
      title="Momentum passes on"
      caption="Momentum is mass × velocity (p = mv). When the first ball hits the row, its momentum passes through the middle balls, which hardly move, and the last ball swings out with the same speed. In a collision, the total momentum before equals the total momentum after (conservation of momentum)."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated Newton's cradle showing momentum passing from one ball to another" className="h-auto w-full">
        <style>{`
          .st-anim .nc-l { transform-box: view-box; transform-origin: 150px 40px; animation: nc-l 2s infinite; }
          .st-anim .nc-r { transform-box: view-box; transform-origin: 270px 40px; animation: nc-r 2s infinite; }
          @keyframes nc-l { 0% { transform: rotate(35deg); animation-timing-function: ease-in; } 25%, 75% { transform: rotate(0deg); animation-timing-function: ease-out; } 100% { transform: rotate(35deg); } }
          @keyframes nc-r { 0%, 25% { transform: rotate(0deg); animation-timing-function: ease-out; } 50% { transform: rotate(-35deg); animation-timing-function: ease-in; } 75%, 100% { transform: rotate(0deg); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f8fafc" />
        <rect x="100" y="34" width="220" height="8" rx="4" fill="#475569" />
        <rect x="100" y="34" width="8" height="170" fill="#475569" />
        <rect x="312" y="34" width="8" height="170" fill="#475569" />
        <rect x="80" y="200" width="260" height="10" rx="4" fill="#334155" />
        {xs.map((x, i) => (
          <g key={x} className={i === 0 ? "nc-l" : i === 4 ? "nc-r" : undefined}>
            <line x1={x} y1="40" x2={x} y2="146" stroke="#94a3b8" strokeWidth="2" />
            <circle cx={x} cy="160" r="15" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
          </g>
        ))}
        <text x="20" y="232" fontSize="12" fill="#0f172a">Momentum before the hit = momentum after: p = m × v</text>
      </svg>
    </AnimationFrame>
  );
}
