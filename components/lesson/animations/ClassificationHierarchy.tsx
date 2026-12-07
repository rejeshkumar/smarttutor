import { AnimationFrame } from "./AnimationFrame";

const LEVELS = [
  ["Kingdom", "Animalia", "animals"],
  ["Phylum", "Chordata", "with a backbone (notochord)"],
  ["Class", "Mammalia", "mammals"],
  ["Order", "Carnivora", "meat eaters"],
  ["Family", "Felidae", "cats"],
  ["Genus", "Panthera", "big cats"],
  ["Species", "tigris", "the tiger"],
] as const;

/** The hierarchy of classification: each level holds fewer, more similar organisms, down to one species. */
export function ClassificationHierarchy() {
  return (
    <AnimationFrame
      title="Levels of classification"
      caption="Organisms are grouped in levels, from the biggest group (kingdom) to the smallest (species). At each step down, the group holds fewer kinds of organisms, and they share more features. The tiger: Animalia, Chordata, Mammalia, Carnivora, Felidae, Panthera, tigris."
    >
      <svg viewBox="0 0 420 270" role="img" aria-label="Animated funnel of classification levels from kingdom to species, using the tiger" className="h-auto w-full">
        <style>{`
          ${LEVELS.map((_, i) => {
            const a = 2 + i * 10;
            return `.st-anim .ch-l${i} { animation: ch-l${i} 10s ease-out infinite; }
          @keyframes ch-l${i} { 0%, ${a}% { opacity: 0; transform: translateX(-24px); } ${a + 5}%, 94% { opacity: 1; transform: translateX(0); } 100% { opacity: 0; } }`;
          }).join("\n")}
        `}</style>
        <rect x="0" y="0" width="420" height="270" fill="#f8fafc" />
        {LEVELS.map(([level, name, note], i) => {
          const w = 400 - i * 46;
          const x = 10 + (400 - w) / 2;
          const shade = ["#c7d2fe", "#bfdbfe", "#bae6fd", "#a5f3fc", "#99f6e4", "#a7f3d0", "#fde68a"][i];
          return (
            <g key={level} className={`ch-l${i}`}>
              <rect x={x} y={8 + i * 36} width={w} height="30" rx="8" fill={shade} stroke="#64748b" />
              <text x={x + 10} y={28 + i * 36} fontSize="12" fontWeight="700" fill="#0f172a">{level}</text>
              <text x={x + Math.max(84, w / 2)} y={28 + i * 36} fontSize="12" fontStyle="italic" textAnchor="middle" fill="#1e293b">{name}</text>
              {i < 5 && <text x={x + w - 10} y={28 + i * 36} fontSize="10" textAnchor="end" fill="#475569">{note}</text>}
            </g>
          );
        })}
        <text x="318" y="250" fontSize="28">🐅</text>
        <text x="10" y="262" fontSize="11" fill="#334155">Fewer kinds, more alike at each step ↓</text>
      </svg>
    </AnimationFrame>
  );
}
