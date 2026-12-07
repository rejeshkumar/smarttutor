import { AnimationFrame } from "./AnimationFrame";

const KINGDOMS = [
  { name: "Monera", emoji: "🦠", trait: "1 cell, no nucleus", eg: "bacteria", color: "#fde68a" },
  { name: "Protista", emoji: "🫧", trait: "1 cell, has nucleus", eg: "amoeba", color: "#bae6fd" },
  { name: "Fungi", emoji: "🍄", trait: "absorb food", eg: "mushroom", color: "#fed7aa" },
  { name: "Plantae", emoji: "🌿", trait: "make own food", eg: "fern, mango", color: "#bbf7d0" },
  { name: "Animalia", emoji: "🐘", trait: "eat other living things", eg: "fish, human", color: "#fecdd3" },
];

/** Whittaker's five kingdoms: living things sorted by cell type, body and how they get food. */
export function FiveKingdoms() {
  return (
    <AnimationFrame
      title="The five kingdoms"
      caption="Whittaker sorted all living things into five kingdoms using a few questions: does the cell have a nucleus? Is the body one cell or many? Does it make its own food, absorb it, or eat it? Monera, Protista, Fungi, Plantae and Animalia."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated sorting of living things into the five kingdoms" className="h-auto w-full">
        <style>{`
          .st-anim .fk-line { stroke-dasharray: 120; }
          ${KINGDOMS.map((_, i) => {
            const a = 4 + i * 12;
            return `.st-anim .fk-k${i} { animation: fk-k${i} 9s ease-out infinite; }
          .st-anim .fk-line${i} { animation: fk-line${i} 9s ease-out infinite; }
          @keyframes fk-k${i} { 0%, ${a}% { opacity: 0; transform: translateY(-50px); } ${a + 6}%, 94% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }
          @keyframes fk-line${i} { 0%, ${a - 4}% { stroke-dashoffset: 120; } ${a + 2}%, 100% { stroke-dashoffset: 0; } }`;
          }).join("\n")}
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f8fafc" />
        <rect x="140" y="10" width="140" height="34" rx="17" fill="#e0e7ff" stroke="#4f46e5" />
        <text x="210" y="32" fontSize="13" fontWeight="600" textAnchor="middle" fill="#312e81">All living things</text>
        {KINGDOMS.map((k, i) => {
          const x = 44 + i * 83;
          return (
            <g key={k.name}>
              <path className={`fk-line fk-line${i}`} d={`M210 44 C210 70 ${x} 60 ${x} 84`} stroke="#94a3b8" strokeWidth="2" fill="none" />
              <g className={`fk-k${i}`}>
                <rect x={x - 39} y="84" width="78" height="150" rx="10" fill={k.color} stroke="#64748b" />
                <text x={x} y="104" fontSize="12" fontWeight="700" textAnchor="middle" fill="#0f172a">{k.name}</text>
                <text x={x} y="144" fontSize="30" textAnchor="middle">{k.emoji}</text>
                {k.trait.split(" ").reduce<string[]>((lines, w) => {
                  const last = lines[lines.length - 1];
                  if (last && (last + " " + w).length <= 11) lines[lines.length - 1] = last + " " + w;
                  else lines.push(w);
                  return lines;
                }, []).map((line, j) => (
                  <text key={j} x={x} y={170 + j * 14} fontSize="11" textAnchor="middle" fill="#334155">{line}</text>
                ))}
                <text x={x} y="226" fontSize="10" fontStyle="italic" textAnchor="middle" fill="#475569">{k.eg}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </AnimationFrame>
  );
}
