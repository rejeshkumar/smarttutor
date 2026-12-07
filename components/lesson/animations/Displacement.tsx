import { AnimationFrame } from "./AnimationFrame";

/** Distance vs displacement: a walker takes a winding path; displacement is the straight arrow from start to end. */
export function Displacement() {
  const path = "M60 190 C100 80 160 60 200 120 S300 210 360 80";
  return (
    <AnimationFrame
      title="Distance and displacement"
      caption="The walker follows the winding path: the length of that path is the distance travelled. Displacement is the straight line from start to finish, with a direction. It can be much shorter than the distance, and is zero if you end where you started."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram comparing distance and displacement" className="h-auto w-full">
        <style>{`
          .st-anim .dp-trail { stroke-dasharray: 420; animation: dp-draw 6s linear infinite; }
          .st-anim .dp-walker { offset-path: path("${path}"); animation: dp-walk 6s linear infinite; }
          .st-anim .dp-arrow { animation: dp-show 6s ease-out infinite; }
          @keyframes dp-draw { from { stroke-dashoffset: 420; } 80%, to { stroke-dashoffset: 0; } }
          @keyframes dp-walk { from { offset-distance: 0%; } 80%, to { offset-distance: 100%; } }
          @keyframes dp-show { 0%, 78% { opacity: 0; } 88%, 100% { opacity: 1; } }
          @media (prefers-reduced-motion: reduce) { .st-anim .dp-walker { offset-distance: 100%; } }
        `}</style>
        <defs>
          <marker id="dp-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#dc2626" />
          </marker>
        </defs>
        <path d={path} fill="none" stroke="#cbd5e1" strokeWidth="4" strokeDasharray="6 6" />
        <path className="dp-trail" d={path} fill="none" stroke="#2563eb" strokeWidth="4" />
        <line className="dp-arrow" x1="60" y1="190" x2="356" y2="84" stroke="#dc2626" strokeWidth="4" markerEnd="url(#dp-head)" />
        <circle className="dp-walker" r="9" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
        <circle cx="60" cy="190" r="6" fill="#0f172a" />
        <circle cx="360" cy="80" r="6" fill="#0f172a" />
        <text x="40" y="214" fontSize="12" fill="#0f172a">Start</text>
        <text x="352" y="66" fontSize="12" fill="#0f172a">Finish</text>
        <text x="100" y="40" fontSize="12" fill="#1d4ed8">Distance: length of the path walked</text>
        <text x="190" y="196" fontSize="12" fill="#b91c1c">Displacement: straight</text>
        <text x="190" y="210" fontSize="12" fill="#b91c1c">from start to finish</text>
      </svg>
    </AnimationFrame>
  );
}
