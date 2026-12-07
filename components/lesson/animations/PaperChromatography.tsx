import { AnimationFrame } from "./AnimationFrame";

/** Paper chromatography: water climbs the paper and carries each dye in the ink a different distance. */
export function PaperChromatography() {
  const dyes = [
    { colour: "#eab308", rise: 120, name: "yellow" },
    { colour: "#ef4444", rise: 82, name: "red" },
    { colour: "#2563eb", rise: 44, name: "blue" },
  ];
  return (
    <AnimationFrame
      title="Paper chromatography"
      caption="A dot of black ink sits just above the water. As water soaks up the paper, it carries the dyes in the ink with it. Dyes that dissolve better travel further, so the one dot splits into separate colours."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of paper chromatography" className="h-auto w-full">
        <style>{`
          .st-anim .front { transform-origin: 210px 214px; animation: st-soak 7s ease-out infinite; }
          .st-anim .dye { animation: st-climb 7s ease-out infinite; }
          .st-anim .ink { animation: st-fade 7s ease-out infinite; }
          @keyframes st-soak { 0% { transform: scaleY(.04); } 85%, 100% { transform: scaleY(1); } }
          @keyframes st-climb { 0% { transform: translateY(0); } 85%, 100% { transform: translateY(calc(var(--rise) * -1px)); } }
          @keyframes st-fade { 0%, 10% { opacity: 1; } 30%, 100% { opacity: 0; } }
          .st-paused * { animation-play-state: paused !important; }
          @media (prefers-reduced-motion: reduce) {
            .st-anim .front { animation: none; }
            .st-anim .dye { animation: none; transform: translateY(calc(var(--rise) * -1px)); }
            .st-anim .ink { animation: none; opacity: 0; }
          }
        `}</style>
        {/* rod and paper */}
        <rect x="120" y="14" width="180" height="6" rx="3" fill="#78716c" />
        <rect x="180" y="20" width="60" height="206" fill="#fafaf9" stroke="#a8a29e" />
        {/* water soaking up the paper */}
        <rect className="front" x="181" y="54" width="58" height="160" fill="#bae6fd" opacity=".55" />
        {/* jar and water */}
        <path d="M150 120 L150 236 L270 236 L270 120" fill="none" stroke="#334155" strokeWidth="2" />
        <rect x="151" y="214" width="118" height="21" fill="#38bdf8" opacity=".6" />
        {/* pencil start line */}
        <line x1="184" y1="200" x2="236" y2="200" stroke="#57534e" strokeDasharray="3 3" />
        {/* the dyes */}
        {dyes.map((d) => (
          <circle
            key={d.name}
            className="dye"
            cx="210"
            cy="200"
            r="7"
            fill={d.colour}
            opacity=".85"
            style={{ ["--rise" as string]: d.rise }}
          />
        ))}
        <circle className="ink" cx="210" cy="200" r="8" fill="#1c1917" />
        {/* labels */}
        <text x="280" y="78" fontSize="12" fill="#854d0e">dissolves best:</text>
        <text x="280" y="92" fontSize="12" fill="#854d0e">travels furthest</text>
        <text x="280" y="160" fontSize="12" fill="#1e3a8a">travels least</text>
        <text x="30" y="204" fontSize="12" fill="#0f172a">ink dot on start line</text>
        <text x="30" y="230" fontSize="12" fill="#0f172a">water</text>
        <text x="246" y="40" fontSize="12" fill="#0f172a">filter paper</text>
      </svg>
    </AnimationFrame>
  );
}
