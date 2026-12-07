import { AnimationFrame } from "./AnimationFrame";

/** Uniform circular motion: constant speed, but the velocity arrow (tangent) keeps changing direction. */
export function CircularMotion() {
  return (
    <AnimationFrame
      title="Circular motion"
      caption="The ball moves round the circle at a steady speed, but its direction changes all the time. Its velocity always points along the circle (a tangent), so the velocity keeps changing even though the speed doesn't. If the string snapped, the ball would fly off along that tangent."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of an object moving in a circle" className="h-auto w-full">
        <style>{`
          .st-anim .cm-arm { transform-origin: 160px 125px; animation: cm-spin 4s linear infinite; }
          @keyframes cm-spin { to { transform: rotate(360deg); } }
        `}</style>
        <defs>
          <marker id="cm-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#16a34a" />
          </marker>
        </defs>
        <circle cx="160" cy="125" r="90" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="6 6" />
        <circle cx="160" cy="125" r="5" fill="#334155" />
        <g className="cm-arm">
          <line x1="160" y1="125" x2="250" y2="125" stroke="#94a3b8" strokeWidth="2" />
          <line x1="250" y1="125" x2="250" y2="60" stroke="#16a34a" strokeWidth="4" markerEnd="url(#cm-head)" />
          <circle cx="250" cy="125" r="12" fill="#2563eb" />
        </g>
        <text x="290" y="90" fontSize="12" fill="#16a34a">Velocity: along</text>
        <text x="290" y="104" fontSize="12" fill="#16a34a">the circle, always</text>
        <text x="290" y="118" fontSize="12" fill="#16a34a">changing direction</text>
        <text x="290" y="160" fontSize="12" fill="#0f172a">Speed stays</text>
        <text x="290" y="174" fontSize="12" fill="#0f172a">the same</text>
      </svg>
    </AnimationFrame>
  );
}
