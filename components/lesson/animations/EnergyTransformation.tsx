import { AnimationFrame } from "./AnimationFrame";

/** Energy changes form: water's potential energy → kinetic → electrical → light and heat. */
export function EnergyTransformation() {
  return (
    <AnimationFrame
      title="Energy changes form"
      caption="Energy is never made or destroyed; it changes from one form to another. Water stored high in a dam has potential energy. As it falls it gains kinetic energy, which spins a turbine. A generator turns this into electrical energy, and a bulb changes it to light and some heat."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated chain from falling water to turbine, generator and glowing bulb" className="h-auto w-full">
        <style>{`
          .st-anim .et-fall { stroke-dasharray: 8 8; animation: st-flow .5s linear infinite; }
          .st-anim .et-turb { transform-box: fill-box; transform-origin: center; animation: et-spin 1s linear infinite; }
          .st-anim .et-wire { stroke-dasharray: 6 8; animation: st-flow .7s linear infinite; }
          .st-anim .et-glow { animation: et-glow 1s ease-in-out infinite alternate; }
          @keyframes et-spin { to { transform: rotate(360deg); } }
          @keyframes et-glow { from { opacity: .45; } to { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f0f9ff" />
        <rect x="10" y="40" width="70" height="130" fill="#38bdf8" />
        <path d="M80 40 L100 40 L110 190 L80 190 Z" fill="#94a3b8" />
        <path className="et-fall" d="M86 150 C110 156 120 170 140 176" stroke="#0284c7" strokeWidth="6" fill="none" />
        <g className="et-turb">
          <circle cx="156" cy="176" r="18" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
          <path d="M156 160 v32 M140 176 h32 M145 165 l22 22 M167 165 l-22 22" stroke="#334155" strokeWidth="3" />
        </g>
        <rect x="190" y="160" width="46" height="32" rx="6" fill="#cbd5e1" stroke="#334155" />
        <text x="196" y="181" fontSize="11" fill="#0f172a">Gen.</text>
        <path className="et-wire" d="M236 176 H330 V120" stroke="#f59e0b" strokeWidth="3" fill="none" />
        <circle className="et-glow" cx="330" cy="98" r="28" fill="#fde047" />
        <circle cx="330" cy="98" r="18" fill="#fef9c3" stroke="#a16207" strokeWidth="2" />
        <rect x="322" y="114" width="16" height="10" fill="#64748b" />
        <text x="12" y="32" fontSize="11" fill="#0c4a6e">Potential energy</text>
        <text x="92" y="214" fontSize="11" fill="#0c4a6e">Kinetic energy</text>
        <text x="186" y="214" fontSize="11" fill="#0c4a6e">Electrical energy</text>
        <text x="300" y="56" fontSize="11" fill="#854d0e">Light + heat</text>
        <text x="120" y="20" fontSize="12" fontWeight="600" fill="#0f172a">PE → KE → electrical → light and heat</text>
      </svg>
    </AnimationFrame>
  );
}
