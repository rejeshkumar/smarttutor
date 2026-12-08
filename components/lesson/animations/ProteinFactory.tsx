import { AnimationFrame } from "./AnimationFrame";

/** How a cell makes and ships a protein: nucleus → ribosome on ER → Golgi → out of the cell, powered by mitochondria. */
export function ProteinFactory() {
  return (
    <AnimationFrame
      title="The cell as a factory"
      caption="The nucleus holds the instructions (DNA) and sends a copy out. Ribosomes on the rough endoplasmic reticulum build proteins from those instructions. The Golgi apparatus packs them into small sacs (vesicles) and sends them where they are needed. Mitochondria release the energy for all this work."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated path of a protein from nucleus to ribosome, Golgi and out of the cell" className="h-auto w-full">
        <style>{`
          .st-anim .pf-msg { animation: pf-msg 6s ease-in-out infinite; }
          .st-anim .pf-prot { animation: pf-prot 6s ease-in-out infinite; }
          .st-anim .pf-glow { animation: pf-glow 1.2s ease-in-out infinite alternate; }
          @keyframes pf-msg { 0% { transform: translate(0, 0); opacity: 0; } 5% { opacity: 1; } 30% { transform: translate(90px, -4px); opacity: 1; } 34%, 100% { transform: translate(90px, -4px); opacity: 0; } }
          @keyframes pf-prot { 0%, 32% { transform: translate(0, 0); opacity: 0; } 36% { opacity: 1; } 62% { transform: translate(98px, 6px); } 90% { transform: translate(186px, -10px); opacity: 1; } 96%, 100% { transform: translate(186px, -10px); opacity: 0; } }
          @keyframes pf-glow { from { opacity: .55; } to { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f8fafc" />
        <rect x="10" y="20" width="370" height="210" rx="60" fill="#ecfccb" stroke="#4d7c0f" strokeWidth="3" />
        <circle cx="80" cy="125" r="44" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="3" />
        <path d="M58 112 q10 -14 20 0 t20 0 M58 132 q10 -14 20 0 t20 0" stroke="#6d28d9" strokeWidth="2" fill="none" />
        <text x="54" y="184" fontSize="12" fill="#4c1d95">Nucleus</text>
        <text x="40" y="198" fontSize="10" fill="#4c1d95">(instructions)</text>
        <path d="M150 90 q15 20 0 40 t0 40 M166 90 q15 20 0 40 t0 40" stroke="#b45309" strokeWidth="4" fill="none" />
        {[96, 112, 128, 144, 160].map((y) => (
          <circle key={y} cx={y % 32 === 0 ? 158 : 175} cy={y} r="3" fill="#7c2d12" />
        ))}
        <text x="128" y="196" fontSize="11" fill="#7c2d12">Ribosomes on ER</text>
        <text x="138" y="210" fontSize="10" fill="#7c2d12">(build protein)</text>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M240 ${100 + i * 14} q24 -8 48 0`} stroke="#db2777" strokeWidth="6" strokeLinecap="round" fill="none" />
        ))}
        <text x="238" y="170" fontSize="12" fill="#9d174d">Golgi</text>
        <text x="238" y="184" fontSize="10" fill="#9d174d">(packs and ships)</text>
        <g className="pf-glow">
          <ellipse cx="300" cy="56" rx="26" ry="12" fill="#fdba74" stroke="#c2410c" strokeWidth="2" />
          <path d="M280 56 q5 -8 10 0 t10 0 t10 0 t10 0" stroke="#c2410c" fill="none" />
        </g>
        <text x="222" y="40" fontSize="11" fill="#9a3412">Mitochondrion (energy)</text>
        <path className="pf-msg" d="M104 112 q6 -6 12 0 t12 0 t12 0" stroke="#7c3aed" strokeWidth="3" fill="none" />
        <circle className="pf-prot" cx="186" cy="110" r="7" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
        <text x="384" y="102" fontSize="11" fill="#14532d">out</text>
        <text x="384" y="116" fontSize="11" fill="#14532d">→</text>
      </svg>
    </AnimationFrame>
  );
}
