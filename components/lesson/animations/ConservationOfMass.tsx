import { AnimationFrame } from "./AnimationFrame";

/** Conservation of mass: two solutions react in a closed flask on a balance; the reading doesn't change. */
export function ConservationOfMass() {
  return (
    <AnimationFrame
      title="Conservation of mass"
      caption="Two solutions are kept separate inside a closed flask on a balance. When the flask is tipped, they mix and react, forming a new substance (a solid appears). The balance reading stays exactly the same: mass is neither created nor destroyed in a chemical reaction."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated reaction on a balance showing mass stays the same" className="h-auto w-full">
        <style>{`
          .st-anim .cm2-tube { transform-origin: 228px 110px; animation: cm2-tip 7s ease-in-out infinite; }
          .st-anim .cm2-ppt { animation: cm2-ppt 7s ease-out infinite; }
          @keyframes cm2-tip { 0%, 20% { transform: rotate(0); } 40%, 100% { transform: rotate(-70deg); } }
          @keyframes cm2-ppt { 0%, 40% { opacity: 0; } 70%, 100% { opacity: 1; } }
        `}</style>
        <rect x="120" y="190" width="180" height="40" rx="6" fill="#334155" />
        <rect x="170" y="200" width="80" height="20" rx="3" fill="#bbf7d0" />
        <text x="183" y="215" fontSize="13" fill="#14532d" fontFamily="monospace">152.40 g</text>
        <rect x="140" y="180" width="140" height="10" fill="#64748b" />
        <path d="M190 60 L190 100 L160 176 L260 176 L230 100 L230 60 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect x="186" y="50" width="48" height="12" rx="3" fill="#78716c" />
        <path d="M172 146 L248 146 L258 174 L162 174 Z" fill="#bae6fd" opacity=".8" />
        <g className="cm2-ppt" fill="#fde68a">
          <circle cx="190" cy="168" r="4" /><circle cx="205" cy="166" r="4" /><circle cx="220" cy="169" r="4" /><circle cx="234" cy="166" r="4" />
        </g>
        <g className="cm2-tube">
          <rect x="220" y="70" width="16" height="60" rx="8" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
          <rect x="222" y="100" width="12" height="28" rx="6" fill="#c4b5fd" />
        </g>
        <text x="270" y="90" fontSize="12" fill="#0f172a">Closed flask: nothing</text>
        <text x="270" y="104" fontSize="12" fill="#0f172a">gets in or out</text>
        <text x="20" y="160" fontSize="12" fill="#a16207">New solid forms</text>
        <text x="130" y="246" fontSize="12" fill="#14532d">Mass before = mass after</text>
      </svg>
    </AnimationFrame>
  );
}
