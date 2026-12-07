import { AnimationFrame } from "./AnimationFrame";

/** Balanced and unbalanced forces: a tug of war stays still when forces are equal and moves when one side pulls harder. */
export function BalancedForces() {
  return (
    <AnimationFrame
      title="Balanced and unbalanced forces"
      caption="When both teams pull equally hard, the forces are balanced: the net force is zero and the rope doesn't move. When one team pulls harder, the forces are unbalanced, and the rope moves towards the stronger pull."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated tug of war showing balanced and unbalanced forces" className="h-auto w-full">
        <style>{`
          .st-anim .bf-rope { animation: bf-move 8s ease-in-out infinite; }
          .st-anim .bf-big { transform-box: fill-box; transform-origin: 100% 50%; animation: bf-grow 8s ease-in-out infinite; }
          .st-anim .bf-label1 { animation: bf-a 8s linear infinite; }
          .st-anim .bf-label2 { animation: bf-b 8s linear infinite; }
          @keyframes bf-move { 0%, 45% { transform: translateX(0); } 90%, 100% { transform: translateX(-60px); } }
          @keyframes bf-grow { 0%, 45% { transform: scaleX(1); } 55%, 100% { transform: scaleX(1.8); } }
          @keyframes bf-a { 0%, 45% { opacity: 1; } 50%, 100% { opacity: 0; } }
          @keyframes bf-b { 0%, 45% { opacity: 0; } 50%, 100% { opacity: 1; } }
        `}</style>
        <g className="bf-rope">
          <line x1="70" y1="140" x2="350" y2="140" stroke="#a16207" strokeWidth="5" />
          <rect x="204" y="128" width="12" height="24" fill="#dc2626" />
          {[70, 100].map((x) => (
            <g key={x}>
              <circle cx={x} cy="104" r="10" fill="#2563eb" />
              <line x1={x} y1="114" x2={x + 8} y2="150" stroke="#2563eb" strokeWidth="6" />
              <line x1={x + 8} y1="150" x2={x - 6} y2="182" stroke="#2563eb" strokeWidth="6" />
            </g>
          ))}
          {[320, 350].map((x) => (
            <g key={x}>
              <circle cx={x} cy="104" r="10" fill="#ea580c" />
              <line x1={x} y1="114" x2={x - 8} y2="150" stroke="#ea580c" strokeWidth="6" />
              <line x1={x - 8} y1="150" x2={x + 6} y2="182" stroke="#ea580c" strokeWidth="6" />
            </g>
          ))}
        </g>
        <line x1="210" y1="60" x2="300" y2="60" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
        <g className="bf-big">
          <line x1="120" y1="60" x2="210" y2="60" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" />
        </g>
        <text className="bf-label1" x="120" y="226" fontSize="13" fill="#0f172a">Equal pulls: balanced, no movement</text>
        <text className="bf-label2" x="100" y="226" fontSize="13" fill="#0f172a">Left pulls harder: unbalanced, rope moves left</text>
        <text x="150" y="44" fontSize="12" fill="#334155">Forces on the rope</text>
      </svg>
    </AnimationFrame>
  );
}
