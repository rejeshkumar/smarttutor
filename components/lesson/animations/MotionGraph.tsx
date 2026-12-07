import { AnimationFrame } from "./AnimationFrame";

/** Position-time graphs: uniform motion draws a straight line, speeding up draws a curve. */
export function MotionGraph() {
  return (
    <AnimationFrame
      title="Position-time graphs"
      caption="As each car moves, its position is plotted against time. The blue car covers equal distances in equal times (uniform motion), so its graph is a straight line; the steeper the line, the faster it goes. The red car speeds up, so its graph curves upward. A flat line means the object is at rest."
    >
      <svg viewBox="0 0 420 270" role="img" aria-label="Animated cars with their position-time graphs being drawn" className="h-auto w-full">
        <style>{`
          .st-anim .mg2-a { animation: mg2-a 5s linear infinite; }
          .st-anim .mg2-b { animation: mg2-b 5s cubic-bezier(.55, 0, 1, .45) infinite; }
          .st-anim .mg2-la { animation: mg2-l 5s linear infinite; }
          .st-anim .mg2-lb { animation: mg2-l 5s linear infinite; }
          @keyframes mg2-a { 0% { transform: translateX(-300px); } 90%, 100% { transform: translateX(0); } }
          @keyframes mg2-b { 0% { transform: translateX(-300px); } 90%, 100% { transform: translateX(0); } }
          @keyframes mg2-l { 0% { stroke-dashoffset: 1; } 90%, 100% { stroke-dashoffset: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="270" fill="#f8fafc" />
        <line x1="40" y1="34" x2="400" y2="34" stroke="#cbd5e1" strokeWidth="14" />
        <line x1="40" y1="64" x2="400" y2="64" stroke="#cbd5e1" strokeWidth="14" />
        <g className="mg2-a"><rect x="336" y="26" width="30" height="16" rx="5" fill="#2563eb" /></g>
        <g className="mg2-b"><rect x="336" y="56" width="30" height="16" rx="5" fill="#dc2626" /></g>
        <text x="4" y="38" fontSize="10" fill="#1d4ed8">steady</text>
        <text x="4" y="68" fontSize="10" fill="#b91c1c">faster</text>
        <line x1="60" y1="240" x2="390" y2="240" stroke="#0f172a" strokeWidth="2" />
        <line x1="60" y1="240" x2="60" y2="90" stroke="#0f172a" strokeWidth="2" />
        {[1, 2, 3, 4].map((i) => (
          <line key={i} x1={60 + i * 75} y1="240" x2={60 + i * 75} y2="90" stroke="#e2e8f0" />
        ))}
        <text x="200" y="262" fontSize="12" fill="#0f172a">Time →</text>
        <text x="14" y="160" fontSize="12" fill="#0f172a" transform="rotate(-90 22 160)">Position →</text>
        <path className="mg2-la" pathLength="1" strokeDasharray="1 1" d="M60 240 L360 100" stroke="#2563eb" strokeWidth="3" fill="none" />
        <path className="mg2-lb" pathLength="1" strokeDasharray="1 1" d="M60 240 Q240 240 360 100" stroke="#dc2626" strokeWidth="3" fill="none" />
        <text x="250" y="132" fontSize="11" fill="#1d4ed8">straight line</text>
        <text x="300" y="200" fontSize="11" fill="#b91c1c">curve</text>
      </svg>
    </AnimationFrame>
  );
}
