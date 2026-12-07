import { AnimationFrame } from "./AnimationFrame";

/** Pendulum: energy swaps between potential (high, slow) and kinetic (low, fast); the total stays the same. */
export function PendulumEnergy() {
  return (
    <AnimationFrame
      title="Kinetic and potential energy"
      caption="At the ends of its swing the bob is highest and stops for an instant: all its energy is potential. At the bottom it is lowest and fastest: the energy is now kinetic. Energy keeps changing from one form to the other, but the total stays the same (ignoring air resistance)."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated pendulum showing kinetic and potential energy" className="h-auto w-full">
        <style>{`
          .st-anim .pe-arm { transform-origin: 140px 30px; animation: pe-swing 3s ease-in-out infinite alternate; }
          .st-anim .pe-ke { transform-box: fill-box; transform-origin: 50% 100%; animation: pe-ke 1.5s ease-in-out infinite alternate; }
          .st-anim .pe-pe { transform-box: fill-box; transform-origin: 50% 100%; animation: pe-pe 1.5s ease-in-out infinite alternate; }
          @keyframes pe-swing { from { transform: rotate(40deg); } to { transform: rotate(-40deg); } }
          @keyframes pe-ke { from { transform: scaleY(.04); } to { transform: scaleY(1); } }
          @keyframes pe-pe { from { transform: scaleY(1); } to { transform: scaleY(.04); } }
        `}</style>
        <line x1="60" y1="30" x2="220" y2="30" stroke="#334155" strokeWidth="5" />
        <path d="M45 120 Q140 270 235 120" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 5" />
        <g className="pe-arm">
          <line x1="140" y1="30" x2="140" y2="190" stroke="#475569" strokeWidth="2" />
          <circle cx="140" cy="198" r="14" fill="#2563eb" />
        </g>
        <rect x="290" y="60" width="36" height="140" fill="#f1f5f9" stroke="#cbd5e1" />
        <rect x="350" y="60" width="36" height="140" fill="#f1f5f9" stroke="#cbd5e1" />
        <rect className="pe-pe" x="290" y="60" width="36" height="140" fill="#f59e0b" />
        <rect className="pe-ke" x="350" y="60" width="36" height="140" fill="#16a34a" />
        <text x="280" y="220" fontSize="12" fill="#b45309">Potential</text>
        <text x="350" y="220" fontSize="12" fill="#15803d">Kinetic</text>
        <text x="280" y="44" fontSize="12" fill="#0f172a">Energy of the bob</text>
        <text x="20" y="236" fontSize="12" fill="#0f172a">Fastest at the bottom, stops at each end</text>
      </svg>
    </AnimationFrame>
  );
}
