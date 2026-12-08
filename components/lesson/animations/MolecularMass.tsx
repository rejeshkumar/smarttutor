import { AnimationFrame } from "./AnimationFrame";

const PARTS = [
  { el: "H", mass: 1, color: "#e2e8f0", x: 70 },
  { el: "H", mass: 1, color: "#e2e8f0", x: 150 },
  { el: "O", mass: 16, color: "#f87171", x: 230 },
];

/** Molecular mass: add up the atomic masses of all atoms in the molecule (H₂O = 1 + 1 + 16 = 18 u). */
export function MolecularMass() {
  return (
    <AnimationFrame
      title="Working out molecular mass"
      caption="The molecular mass of a substance is the sum of the atomic masses of all the atoms in one molecule. Water, H₂O, has two hydrogen atoms (1 u each) and one oxygen atom (16 u), so its molecular mass is 1 + 1 + 16 = 18 u. For ionic compounds like NaCl we call it formula unit mass: 23 + 35.5 = 58.5 u."
    >
      <svg viewBox="0 0 420 230" role="img" aria-label="Animated sum of atomic masses in a water molecule" className="h-auto w-full">
        <style>{`
          ${PARTS.map((_, i) => `.st-anim .mm-${i} { animation: mm-${i} 7s infinite; }
          @keyframes mm-${i} { 0%, ${5 + i * 15}% { opacity: 0; transform: translateY(-16px); } ${10 + i * 15}%, 94% { opacity: 1; transform: none; } 100% { opacity: 0; } }`).join("\n")}
          .st-anim .mm-sum { animation: mm-sum 7s infinite; }
          @keyframes mm-sum { 0%, 60% { opacity: 0; } 66%, 94% { opacity: 1; } 100% { opacity: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="230" fill="#f8fafc" />
        <circle cx="330" cy="70" r="24" fill="#f87171" stroke="#991b1b" strokeWidth="2" />
        <circle cx="300" cy="98" r="15" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <circle cx="360" cy="98" r="15" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        <text x="330" y="75" fontSize="14" fontWeight="700" textAnchor="middle" fill="#fff">O</text>
        <text x="300" y="103" fontSize="12" fontWeight="700" textAnchor="middle">H</text>
        <text x="360" y="103" fontSize="12" fontWeight="700" textAnchor="middle">H</text>
        <text x="330" y="140" fontSize="13" textAnchor="middle" fill="#0f172a">H₂O</text>
        {PARTS.map((p, i) => (
          <g key={i} className={`mm-${i}`}>
            <circle cx={p.x} cy="90" r={p.el === "O" ? 26 : 18} fill={p.color} stroke="#475569" strokeWidth="2" />
            <text x={p.x} y="96" fontSize="15" fontWeight="700" textAnchor="middle">{p.el}</text>
            <text x={p.x} y="140" fontSize="14" textAnchor="middle" fill="#0f172a">{p.mass} u</text>
            {i < 2 && <text x={p.x + 40} y="96" fontSize="20" textAnchor="middle" fill="#64748b">+</text>}
          </g>
        ))}
        <g className="mm-sum">
          <text x="40" y="190" fontSize="18" fontWeight="700" fill="#1d4ed8">1 + 1 + 16 = 18 u</text>
          <text x="40" y="212" fontSize="12" fill="#334155">Molecular mass of water</text>
        </g>
      </svg>
    </AnimationFrame>
  );
}
