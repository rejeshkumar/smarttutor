import { AnimationFrame } from "./AnimationFrame";

const STEPS = [
  { x: 210, y: 36, label: "Nitrogen gas (N₂) in air", emoji: "☁️" },
  { x: 360, y: 110, label: "Fixed by lightning and root bacteria", emoji: "⚡" },
  { x: 310, y: 210, label: "Nitrates in soil", emoji: "🟫" },
  { x: 110, y: 210, label: "Plants → animals (proteins)", emoji: "🌱" },
  { x: 60, y: 110, label: "Decomposers, then bacteria free N₂", emoji: "🦠" },
];

/** The nitrogen cycle: N₂ is fixed into nitrates, built into proteins, and returned to the air by bacteria. */
export function NitrogenCycle() {
  return (
    <AnimationFrame
      title="The nitrogen cycle"
      caption="Air is 78% nitrogen, but plants can't use the gas directly. Lightning and bacteria in the root nodules of plants like peas fix it into nitrates in the soil. Plants take up nitrates to make proteins, and animals get them by eating plants. When living things die, decomposers break them down, and other bacteria release nitrogen gas back to the air."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated nitrogen cycle with a nitrogen atom moving around five stages" className="h-auto w-full">
        <style>{`
          .st-anim .nc2-dot { offset-path: path("M210 60 C300 60 350 80 345 110 C340 160 330 190 300 196 L120 196 C80 190 60 150 70 120 C80 80 150 60 210 60"); animation: nc2-move 8s linear infinite; }
          @keyframes nc2-move { from { offset-distance: 0%; } to { offset-distance: 100%; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f0fdf4" />
        <path d="M210 60 C300 60 350 80 345 110 C340 160 330 190 300 196 L120 196 C80 190 60 150 70 120 C80 80 150 60 210 60" stroke="#86efac" strokeWidth="6" fill="none" strokeDasharray="10 8" />
        {STEPS.map((s) => (
          <g key={s.label}>
            <circle cx={s.x} cy={s.y} r="20" fill="#fff" stroke="#16a34a" strokeWidth="2" />
            <text x={s.x} y={s.y + 7} fontSize="18" textAnchor="middle">{s.emoji}</text>
          </g>
        ))}
        <text x="236" y="30" fontSize="11" fill="#14532d">Nitrogen gas (N₂) in air</text>
        <text x="290" y="146" fontSize="11" fill="#14532d">Fixed by lightning</text>
        <text x="290" y="160" fontSize="11" fill="#14532d">and root bacteria</text>
        <text x="270" y="244" fontSize="11" fill="#14532d">Nitrates in soil</text>
        <text x="40" y="244" fontSize="11" fill="#14532d">Plants → animals (proteins)</text>
        <text x="10" y="74" fontSize="11" fill="#14532d">Decomposers, then</text>
        <text x="10" y="88" fontSize="11" fill="#14532d">bacteria free N₂</text>
        <circle className="nc2-dot" r="7" fill="#2563eb" stroke="#fff" strokeWidth="2" />
        <text x="160" y="130" fontSize="12" fontWeight="600" fill="#1d4ed8">● a nitrogen atom</text>
      </svg>
    </AnimationFrame>
  );
}
