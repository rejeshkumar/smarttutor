import { AnimationFrame } from "./AnimationFrame";

/** Fixed pulley: pulling down on the rope lifts the load up; the pulley changes the direction of the force. */
export function Pulley() {
  return (
    <AnimationFrame
      title="Pulley"
      caption="A fixed pulley is a wheel with a rope over it. Pulling the rope down lifts the load up, which is often easier because you can use your body weight. A single fixed pulley only changes the direction of the force: the effort equals the load."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated fixed pulley lifting a load" className="h-auto w-full">
        <style>{`
          .st-anim .pu-wheel { transform-origin: 210px 50px; animation: pu-turn 4s ease-in-out infinite alternate; }
          .st-anim .pu-load { animation: pu-up 4s ease-in-out infinite alternate; }
          .st-anim .pu-pull { animation: pu-down 4s ease-in-out infinite alternate; }
          @keyframes pu-turn { from { transform: rotate(0); } to { transform: rotate(-200deg); } }
          @keyframes pu-up { from { transform: translateY(0); } to { transform: translateY(-80px); } }
          @keyframes pu-down { from { transform: translateY(0); } to { transform: translateY(80px); } }
        `}</style>
        <rect x="150" y="10" width="120" height="8" fill="#475569" />
        <line x1="210" y1="18" x2="210" y2="40" stroke="#475569" strokeWidth="4" />
        <g className="pu-wheel">
          <circle cx="210" cy="50" r="30" fill="#e2e8f0" stroke="#334155" strokeWidth="3" />
          <line x1="180" y1="50" x2="240" y2="50" stroke="#94a3b8" strokeWidth="3" />
          <line x1="210" y1="20" x2="210" y2="80" stroke="#94a3b8" strokeWidth="3" />
        </g>
        <g className="pu-load">
          <line x1="180" y1="50" x2="180" y2="190" stroke="#a16207" strokeWidth="3" />
          <rect x="155" y="190" width="50" height="40" rx="4" fill="#64748b" />
          <text x="164" y="215" fontSize="12" fill="#fff">Load</text>
        </g>
        <g className="pu-pull">
          <line x1="240" y1="50" x2="240" y2="120" stroke="#a16207" strokeWidth="3" />
          <rect x="232" y="118" width="16" height="22" rx="6" fill="#fcd34d" />
        </g>
        <line x1="290" y1="110" x2="290" y2="170" stroke="#16a34a" strokeWidth="5" />
        <path d="M282 166 l8 12 l8 -12 z" fill="#16a34a" />
        <line x1="120" y1="200" x2="120" y2="140" stroke="#2563eb" strokeWidth="5" />
        <path d="M112 144 l8 -12 l8 12 z" fill="#2563eb" />
        <text x="300" y="140" fontSize="12" fill="#15803d">Pull down</text>
        <text x="40" y="130" fontSize="12" fill="#1d4ed8">Load goes up</text>
      </svg>
    </AnimationFrame>
  );
}
