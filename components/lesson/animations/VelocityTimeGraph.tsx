import { AnimationFrame } from "./AnimationFrame";

/** Velocity-time graph: slope is acceleration, area under the line is distance travelled. */
export function VelocityTimeGraph() {
  return (
    <AnimationFrame
      title="Velocity-time graph"
      caption="On a velocity-time graph, a line sloping up means the object is speeding up; the slope is its acceleration. A flat line means steady velocity. The area under the line is the distance travelled: here, the triangle while speeding up plus the rectangle at steady speed."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated velocity-time graph with the area under it filling in" className="h-auto w-full">
        <style>{`
          .st-anim .vt-line { animation: vt-line 6s linear infinite; }
          .st-anim .vt-area { transform-box: view-box; transform-origin: 60px 0; animation: vt-area 6s linear infinite; }
          .st-anim .vt-t { animation: vt-t 6s linear infinite; }
          @keyframes vt-line { 0% { stroke-dashoffset: 1; } 60%, 100% { stroke-dashoffset: 0; } }
          @keyframes vt-area { 0%, 60% { transform: scaleX(0); } 85%, 100% { transform: scaleX(1); } }
          @keyframes vt-t { 0%, 80% { opacity: 0; } 86%, 100% { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f8fafc" />
        <g className="vt-area">
          <path d="M60 210 L190 80 L190 210 Z" fill="#fde68a" />
          <rect x="190" y="80" width="180" height="130" fill="#bbf7d0" />
        </g>
        <line x1="60" y1="210" x2="390" y2="210" stroke="#0f172a" strokeWidth="2" />
        <line x1="60" y1="210" x2="60" y2="40" stroke="#0f172a" strokeWidth="2" />
        <path className="vt-line" pathLength="1" strokeDasharray="1 1" d="M60 210 L190 80 L370 80" stroke="#2563eb" strokeWidth="4" fill="none" />
        <text x="70" y="112" fontSize="12" fill="#1d4ed8">speeding up ↗</text>
        <text x="236" y="72" fontSize="12" fill="#1d4ed8">steady velocity</text>
        <text className="vt-t" x="200" y="150" fontSize="13" fontWeight="600" fill="#14532d">Area = distance</text>
        <text x="200" y="234" fontSize="12" fill="#0f172a">Time (s) →</text>
        <text x="16" y="150" fontSize="12" fill="#0f172a" transform="rotate(-90 24 150)">Velocity (m/s) →</text>
        <text x="64" y="30" fontSize="12" fill="#334155">Slope = acceleration</text>
      </svg>
    </AnimationFrame>
  );
}
