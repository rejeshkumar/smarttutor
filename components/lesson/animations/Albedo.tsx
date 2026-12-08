import { AnimationFrame } from "./AnimationFrame";

/** Albedo: bright snow and ice reflect most sunlight; dark ocean and forest absorb most of it and warm up. */
export function Albedo() {
  return (
    <AnimationFrame
      title="Albedo: reflecting sunlight"
      caption="Albedo is how much sunlight a surface reflects. Fresh snow and ice reflect most of it (high albedo) and stay cool. Dark oceans, forests and roads absorb most of it (low albedo) and warm up. When ice melts, darker water is exposed, it absorbs more heat, and more ice melts."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated sunlight bouncing off snow but absorbed by the ocean" className="h-auto w-full">
        <style>{`
          .st-anim .al-ray { stroke-dasharray: 10 8; animation: st-flow .8s linear infinite; }
          .st-anim .al-heat { animation: st-rise 2s ease-out infinite; }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#eff6ff" />
        <circle cx="210" cy="26" r="20" fill="#facc15" />
        <rect x="0" y="170" width="205" height="70" fill="#f8fafc" stroke="#cbd5e1" />
        <rect x="215" y="170" width="205" height="70" fill="#1e3a8a" />
        {[60, 100, 140].map((x) => (
          <g key={x}>
            <path className="al-ray" d={`M${x + 40} 50 L${x} 170`} stroke="#f59e0b" strokeWidth="3" />
            <path className="al-ray" d={`M${x} 170 L${x - 40} 60`} stroke="#f59e0b" strokeWidth="3" />
          </g>
        ))}
        {[260, 300, 340].map((x, i) => (
          <g key={x}>
            <path className="al-ray" d={`M${x - 40} 50 L${x} 170`} stroke="#f59e0b" strokeWidth="3" />
            {i === 1 && <path className="al-ray" d={`M${x} 170 L${x + 30} 90`} stroke="#f59e0b" strokeWidth="1.5" opacity=".6" />}
            <path className="al-heat" d={`M${x - 6} 200 q6 -8 0 -16 q-6 -8 0 -16`} stroke="#f87171" strokeWidth="2" fill="none" style={{ animationDelay: `${i * 0.5}s` }} />
          </g>
        ))}
        <text x="12" y="200" fontSize="13" fontWeight="600" fill="#0f172a">Snow and ice</text>
        <text x="12" y="216" fontSize="11" fill="#334155">reflects most light: high albedo</text>
        <text x="228" y="214" fontSize="13" fontWeight="600" fill="#f8fafc">Ocean</text>
        <text x="228" y="230" fontSize="11" fill="#e0e7ff">absorbs most: low albedo, warms</text>
      </svg>
    </AnimationFrame>
  );
}
