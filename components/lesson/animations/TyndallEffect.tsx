import { AnimationFrame } from "./AnimationFrame";

/** Tyndall effect: a light beam is invisible in a true solution but seen in a colloid. */
export function TyndallEffect() {
  const sparkles = [
    [304, 120], [318, 130], [332, 118], [346, 128], [360, 121], [312, 136], [340, 112], [354, 136],
  ];
  return (
    <AnimationFrame
      title="Tyndall effect"
      caption="A torch shines through two jars. In salt solution the particles are too tiny to scatter light, so you can't see the beam inside. In milky water (a colloid) the bigger particles scatter the light, so the beam's path lights up."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of the Tyndall effect" className="h-auto w-full">
        <style>{`
          .st-anim .ty-beam { animation: ty-on 4s ease-in-out infinite; }
          .st-anim .ty-sparkle { animation: ty-twinkle 1.2s ease-in-out infinite alternate; }
          @keyframes ty-on { 0%, 10% { opacity: 0; } 30%, 100% { opacity: 1; } }
          @keyframes ty-twinkle { from { opacity: .2; } to { opacity: 1; } }
        `}</style>
        {/* torch */}
        <rect x="14" y="114" width="44" height="22" rx="4" fill="#334155" />
        <path d="M58 110 L72 104 L72 146 L58 140 Z" fill="#475569" />
        <g className="ty-beam">
          {/* beam outside the jars, faint */}
          <path d="M72 112 L150 116 L150 134 L72 138 Z" fill="#fde047" opacity=".35" />
          <path d="M230 116 L290 117 L290 133 L230 134 Z" fill="#fde047" opacity=".35" />
        </g>
        {/* jar 1: clear salt solution */}
        <rect x="150" y="70" width="80" height="140" rx="6" fill="#e0f2fe" opacity=".7" stroke="#334155" strokeWidth="2" />
        {/* jar 2: milky colloid */}
        <rect x="290" y="70" width="80" height="140" rx="6" fill="#f5f5f4" stroke="#334155" strokeWidth="2" />
        <rect x="291" y="71" width="78" height="138" rx="5" fill="#e7e5e4" opacity=".5" />
        {/* the beam lights up inside the colloid (drawn over the jar) */}
        <g className="ty-beam">
          {/* bright beam inside the colloid only */}
          <path d="M290 117 L370 118 L370 132 L290 133 Z" fill="#facc15" opacity=".85" />
          <path d="M370 118 L410 119 L410 131 L370 132 Z" fill="#fde047" opacity=".3" />
          {sparkles.map(([x, y], i) => (
            <circle key={i} className="ty-sparkle" cx={x} cy={y} r="2" fill="#fff" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </g>
        {/* labels */}
        <text x="10" y="100" fontSize="12" fill="#0f172a">Torch</text>
        <text x="138" y="228" fontSize="12" fill="#0369a1">Salt solution:</text>
        <text x="138" y="242" fontSize="12" fill="#0369a1">beam not seen</text>
        <text x="282" y="228" fontSize="12" fill="#a16207">Milky water (colloid):</text>
        <text x="282" y="242" fontSize="12" fill="#a16207">beam is seen</text>
      </svg>
    </AnimationFrame>
  );
}
