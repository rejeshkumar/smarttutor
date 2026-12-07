import { AnimationFrame } from "./AnimationFrame";

/** Insolation and latitude: the same beam of sunlight spreads over a larger area near the poles. */
export function SunAngle() {
  return (
    <AnimationFrame
      title="Why the poles are colder"
      caption="The Earth is round, so sunlight hits it at different angles. Near the equator, the Sun's rays are almost overhead and a beam falls on a small area, heating it strongly. Near the poles, the same beam hits at a slant and spreads over a much larger area, so each part gets less heat. This is why insolation decreases from the equator to the poles."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated sunbeams hitting the equator and a polar region" className="h-auto w-full">
        <style>{`
          .st-anim .sa-ray { stroke-dasharray: 10 8; animation: st-flow .8s linear infinite; }
          .st-anim .sa-hot { animation: sa-hot 1.5s ease-in-out infinite alternate; }
          @keyframes sa-hot { from { opacity: .5; } to { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#0f172a" />
        <circle cx="290" cy="125" r="110" fill="#2563eb" />
        <path d="M290 15 A110 110 0 0 1 400 125 L180 125 A110 110 0 0 1 290 15 Z" fill="#3b82f6" opacity=".25" />
        <line x1="180" y1="125" x2="400" y2="125" stroke="#e2e8f0" strokeDasharray="4 4" />
        <text x="320" y="120" fontSize="11" fill="#e2e8f0">Equator</text>
        {[112, 138].map((y) => (
          <path key={y} className="sa-ray" d={`M10 ${y} H${290 - Math.sqrt(110 * 110 - (y - 125) ** 2)}`} stroke="#facc15" strokeWidth="3" />
        ))}
        {[20, 46].map((y) => (
          <path key={y} className="sa-ray" d={`M10 ${y} H${290 - Math.sqrt(Math.max(0, 110 * 110 - (y - 125) ** 2))}`} stroke="#facc15" strokeWidth="3" />
        ))}
        <path className="sa-hot" d="M181 112 A110 110 0 0 0 181 138" stroke="#ef4444" strokeWidth="8" fill="none" />
        <path className="sa-hot" d="M253 21 A110 110 0 0 0 214 46" stroke="#fb923c" strokeWidth="5" fill="none" opacity=".7" />
        <text x="10" y="160" fontSize="11" fill="#fde68a">Equator: small area,</text>
        <text x="10" y="174" fontSize="11" fill="#fde68a">strong heating</text>
        <text x="10" y="70" fontSize="11" fill="#fde68a">Near the pole: same beam,</text>
        <text x="10" y="84" fontSize="11" fill="#fde68a">bigger area, less heat</text>
        <text x="40" y="240" fontSize="12" fill="#f8fafc">☀️ Sunlight arrives in parallel rays</text>
      </svg>
    </AnimationFrame>
  );
}
