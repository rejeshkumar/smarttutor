import { AnimationFrame } from "./AnimationFrame";

/** Filtration: muddy water poured through filter paper; sand stays behind, clear water drips through. */
export function Filtration() {
  return (
    <AnimationFrame
      title="Filtration"
      caption="Muddy water is poured into a funnel lined with filter paper. The tiny holes in the paper let water through but stop the sand, which stays behind as the residue. The clear liquid that collects in the beaker is the filtrate."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of filtration" className="h-auto w-full">
        <style>{`
          .st-anim .ft-pour { stroke-dasharray: 5 7; animation: st-flow 1s linear infinite; }
          .st-anim .ft-residue { animation: ft-grow 8s ease-out infinite; }
          .st-anim .ft-drip { --fall: 44px; animation: st-drop 1.3s ease-in infinite; }
          .st-anim .ft-filtrate { transform-box: fill-box; transform-origin: 50% 100%; animation: ft-fill 8s ease-out infinite; }
          @keyframes ft-grow { 0% { opacity: 0; } 60%, 100% { opacity: 1; } }
          @keyframes ft-fill { 0% { transform: scaleY(.1); } 90%, 100% { transform: scaleY(1); } }
        `}</style>
        {/* pouring beaker and stream */}
        <path d="M70 18 L120 18 L124 58 L76 66 Z" fill="#e7e5e4" stroke="#334155" strokeWidth="2" transform="rotate(-28 100 40)" />
        <path className="ft-pour" d="M128 50 Q170 56 190 82" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
        {/* funnel and filter paper */}
        <path d="M150 74 L270 74 L218 140 L202 140 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <path d="M160 79 L260 79 L210 134 Z" fill="#fafaf9" stroke="#a8a29e" />
        <path d="M178 99 L242 99 L210 132 Z" fill="#ca8a04" opacity=".45" />
        <g className="ft-residue" fill="#78350f">
          <circle cx="204" cy="124" r="2.5" /><circle cx="211" cy="127" r="2.5" /><circle cx="216" cy="121" r="2.5" />
          <circle cx="208" cy="118" r="2" /><circle cx="200" cy="116" r="2" /><circle cx="219" cy="114" r="2" />
        </g>
        <rect x="205" y="140" width="10" height="38" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <circle className="ft-drip" cx="210" cy="182" r="3" fill="#0ea5e9" />
        <circle className="ft-drip" cx="210" cy="182" r="3" fill="#0ea5e9" style={{ animationDelay: ".65s" }} />
        {/* beaker with filtrate */}
        <path d="M160 190 L164 238 L256 238 L260 190" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect className="ft-filtrate" x="165" y="212" width="90" height="25" fill="#7dd3fc" opacity=".8" />
        {/* labels */}
        <text x="20" y="92" fontSize="12" fill="#0f172a">Muddy water</text>
        <text x="276" y="86" fontSize="12" fill="#0f172a">Filter paper</text>
        <text x="268" y="118" fontSize="12" fill="#78350f">Residue: sand</text>
        <text x="268" y="132" fontSize="12" fill="#78350f">stays behind</text>
        <text x="270" y="222" fontSize="12" fill="#0369a1">Filtrate: clear water</text>
      </svg>
    </AnimationFrame>
  );
}
