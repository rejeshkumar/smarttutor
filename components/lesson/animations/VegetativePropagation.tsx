import { AnimationFrame } from "./AnimationFrame";

/** Vegetative propagation: new plants grow from a potato's eyes and from buds on a Bryophyllum leaf. */
export function VegetativePropagation() {
  return (
    <AnimationFrame
      title="New plants from stems and leaves"
      caption="Some plants make new plants without seeds, from their roots, stems or leaves. This is vegetative propagation. A potato (a stem) sprouts shoots and roots from its 'eyes'. Bryophyllum grows tiny plants from buds along the edge of its leaf. The new plants are exact copies of the parent."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated potato sprouting from its eyes and Bryophyllum leaf growing buds" className="h-auto w-full">
        <style>{`
          .st-anim .vp-grow { transform-box: fill-box; transform-origin: 50% 100%; animation: vp-grow 6s ease-out infinite; }
          .st-anim .vp-root { transform-box: fill-box; transform-origin: 50% 0%; animation: vp-grow 6s ease-out infinite; }
          @keyframes vp-grow { 0%, 10% { transform: scale(0); } 70%, 94% { transform: scale(1); } 100% { transform: scale(0); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f0fdf4" />
        <rect x="0" y="170" width="200" height="70" fill="#d6c5a8" />
        <ellipse cx="100" cy="170" rx="58" ry="34" fill="#d4a373" stroke="#7f5539" strokeWidth="2" />
        {[[70, 152], [110, 142], [134, 168]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3" fill="#7f5539" />
            <path className="vp-grow" d={`M${x} ${y} q-4 -26 4 -46 m-4 18 q10 -6 16 -2 m-14 10 q-10 -6 -16 -2`} stroke="#16a34a" strokeWidth="3" fill="none" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        ))}
        <path className="vp-root" d="M90 202 q-6 18 -14 30 M106 204 q4 16 12 28" stroke="#a16207" strokeWidth="2" fill="none" />
        <text x="40" y="28" fontSize="13" fontWeight="600" fill="#14532d">Potato (stem)</text>
        <text x="40" y="44" fontSize="11" fill="#166534">shoots grow from the eyes</text>
        <path d="M240 150 C260 90 370 90 400 150 C370 200 260 200 240 150 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
        <path d="M240 150 H400" stroke="#15803d" />
        {[[268, 116], [306, 102], [344, 104], [380, 122], [270, 186], [320, 196], [372, 182]].map(([x, y], i) => (
          <g key={`b${i}`} className="vp-grow" style={{ animationDelay: `${i * 0.2}s` }}>
            <path d={`M${x} ${y} v-14`} stroke="#15803d" strokeWidth="2" />
            <ellipse cx={x - 5} cy={y - 16} rx="5" ry="3" fill="#22c55e" />
            <ellipse cx={x + 5} cy={y - 16} rx="5" ry="3" fill="#22c55e" />
          </g>
        ))}
        <text x="240" y="28" fontSize="13" fontWeight="600" fill="#14532d">Bryophyllum leaf</text>
        <text x="240" y="44" fontSize="11" fill="#166534">buds on the edge grow</text>
        <text x="240" y="58" fontSize="11" fill="#166534">into new plants</text>
      </svg>
    </AnimationFrame>
  );
}
