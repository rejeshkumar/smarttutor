import { AnimationFrame } from "./AnimationFrame";

const SAMPLES = [
  { label: "River water", total: 9, h: 1, o: 8 },
  { label: "Rain water", total: 18, h: 2, o: 16 },
  { label: "Sea water (pure)", total: 36, h: 4, o: 32 },
];

/** Law of constant proportions: pure water from anywhere always has hydrogen and oxygen in the mass ratio 1 : 8. */
export function ConstantProportions() {
  return (
    <AnimationFrame
      title="Law of constant proportions"
      caption="A pure compound always contains the same elements in the same fixed ratio by mass, wherever it comes from. Pure water from a river, rain or the sea always splits into hydrogen and oxygen in the mass ratio 1 : 8. This law, with conservation of mass, led Dalton to his atomic theory."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated water samples of different sizes all splitting into hydrogen and oxygen in a 1 to 8 ratio" className="h-auto w-full">
        <style>{`
          .st-anim .cp-split { transform-box: fill-box; transform-origin: 0 50%; animation: cp-split 5s ease-in-out infinite; }
          .st-anim .cp-ratio { animation: cp-ratio 5s infinite; }
          @keyframes cp-split { 0%, 15% { transform: scaleX(0); } 50%, 100% { transform: scaleX(1); } }
          @keyframes cp-ratio { 0%, 50% { opacity: 0; } 58%, 100% { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f0f9ff" />
        {SAMPLES.map((s, i) => {
          const y = 30 + i * 64;
          const w = s.total * 6;
          const hw = (w * s.h) / s.total;
          return (
            <g key={s.label}>
              <text x="10" y={y + 4} fontSize="12" fontWeight="600" fill="#0c4a6e">{s.label}: {s.total} g</text>
              <rect x="10" y={y + 12} width={w} height="18" rx="4" fill="#7dd3fc" stroke="#0369a1" />
              <g className="cp-split">
                <rect x="10" y={y + 34} width={hw} height="14" fill="#e2e8f0" stroke="#475569" />
                <rect x={10 + hw} y={y + 34} width={w - hw} height="14" fill="#fca5a5" stroke="#b91c1c" />
              </g>
              <text className="cp-ratio" x={w + 20} y={y + 46} fontSize="12" fill="#0f172a">H {s.h} g : O {s.o} g = 1 : 8</text>
            </g>
          );
        })}
        <text x="10" y="232" fontSize="12" fill="#334155">⬜ hydrogen  🟥 oxygen: always the same ratio</text>
      </svg>
    </AnimationFrame>
  );
}
