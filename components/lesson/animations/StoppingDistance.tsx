import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Stopping distance = reaction distance + braking distance. */
export function StoppingDistance() {
  return (
    <AnimationFrame
      title="Stopping distance"
      caption="When a driver sees danger, the car keeps going at full speed while they react: that is the reaction distance. Then the brakes slow it down over the braking distance. Together they make the stopping distance. Driving faster, or being distracted, makes both longer, which is why speed limits matter."
    >
      <svg viewBox="0 0 420 210" role="img" aria-label="Animated car covering reaction distance then braking distance before a hazard" className="h-auto w-full">
        <style>{`
          .st-anim .sd-car { animation: sd-car 7s infinite; }
          .st-anim .sd-r { animation: sd-r 7s infinite; }
          .st-anim .sd-b { animation: sd-b 7s infinite; }
          .st-anim .sd-warn { animation: sd-warn 7s infinite; }
          @keyframes sd-car {
            0% { transform: translateX(-120px); animation-timing-function: linear; }
            20% { transform: translateX(-40px); animation-timing-function: linear; }
            40% { transform: translateX(70px); animation-timing-function: cubic-bezier(.2, .7, .4, 1); }
            75%, 100% { transform: translateX(230px); }
          }
          ${stage("sd-warn", 18)}
          ${stage("sd-r", 40)}
          ${stage("sd-b", 75)}
        `}</style>
        <rect x="0" y="0" width="420" height="210" fill="#f8fafc" />
        <rect x="0" y="90" width="420" height="50" fill="#475569" />
        <line x1="0" y1="115" x2="420" y2="115" stroke="#f8fafc" strokeWidth="2" strokeDasharray="14 10" />
        <text x="372" y="124" fontSize="26">🐄</text>
        <text className="sd-warn" x="40" y="70" fontSize="12" fontWeight="600" fill="#b91c1c">Driver sees danger!</text>
        <g className="sd-car" transform="translate(230 0)">
          <rect x="80" y="98" width="44" height="18" rx="5" fill="#dc2626" />
          <rect x="90" y="92" width="22" height="10" rx="3" fill="#fecaca" />
          <circle cx="90" cy="118" r="5" fill="#111827" /><circle cx="116" cy="118" r="5" fill="#111827" />
        </g>
        <g className="sd-r">
          <line x1="84" y1="160" x2="194" y2="160" stroke="#f59e0b" strokeWidth="6" />
          <text x="88" y="180" fontSize="11" fill="#92400e">Reaction distance</text>
          <text x="88" y="194" fontSize="10" fill="#92400e">(full speed)</text>
        </g>
        <g className="sd-b">
          <line x1="194" y1="160" x2="354" y2="160" stroke="#dc2626" strokeWidth="6" />
          <text x="230" y="180" fontSize="11" fill="#991b1b">Braking distance</text>
          <text x="230" y="194" fontSize="10" fill="#991b1b">(slowing down)</text>
          <text x="140" y="28" fontSize="13" fontWeight="700" fill="#0f172a">Stopping distance = reaction + braking</text>
        </g>
      </svg>
    </AnimationFrame>
  );
}
