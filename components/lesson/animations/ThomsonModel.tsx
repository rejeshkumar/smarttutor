import { AnimationFrame } from "./AnimationFrame";

/** Thomson's model: a ball of positive charge with electrons stuck in it, like seeds in a watermelon. */
export function ThomsonModel() {
  const electrons = [[-34, -26], [10, -40], [36, -12], [-14, 2], [22, 26], [-38, 24], [0, 44], [42, 30]];
  return (
    <AnimationFrame
      title="Thomson's watermelon model"
      caption="J.J. Thomson pictured the atom as a sphere of positive charge with electrons spread through it, like seeds in a watermelon. The positive and negative charges are equal, so the atom is neutral overall. Rutherford's gold foil experiment later showed this picture was wrong."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated Thomson atom model compared with a watermelon" className="h-auto w-full">
        <style>{`
          .st-anim .th-e { transform-box: fill-box; transform-origin: center; animation: th-e 1.6s ease-in-out infinite alternate; }
          .st-anim .th-pulse { animation: th-pulse 2s ease-in-out infinite alternate; }
          @keyframes th-e { from { transform: translate(-1.5px, 1px); } to { transform: translate(1.5px, -1px); } }
          @keyframes th-pulse { from { opacity: .7; } to { opacity: 1; } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#fff1f2" />
        <circle className="th-pulse" cx="120" cy="115" r="78" fill="#fecaca" stroke="#e11d48" strokeWidth="3" />
        {[[-50, -10], [-20, -50], [20, 0], [50, -40], [-10, 60], [40, 50], [-56, 40], [4, -18]].map(([dx, dy], i) => (
          <text key={`p${i}`} x={120 + dx} y={115 + dy} fontSize="16" fontWeight="700" fill="#be123c" textAnchor="middle">+</text>
        ))}
        {electrons.map(([dx, dy], i) => (
          <g key={`e${i}`} className="th-e" style={{ animationDelay: `${i * 0.2}s` }}>
            <circle cx={120 + dx} cy={115 + dy} r="8" fill="#1d4ed8" />
            <text x={120 + dx} y={119 + dy} fontSize="12" fontWeight="700" fill="#fff" textAnchor="middle">−</text>
          </g>
        ))}
        <path d="M262 126 A64 64 0 0 0 390 126 Z" fill="#f43f5e" stroke="#15803d" strokeWidth="8" />
        {[[290, 136], [310, 148], [330, 138], [352, 150], [370, 136], [326, 160]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="3" ry="5" fill="#111827" />
        ))}
        <text x="244" y="70" fontSize="13" fill="#881337">Positive sphere = red flesh</text>
        <text x="244" y="88" fontSize="13" fill="#881337">Electrons = seeds</text>
        <text x="40" y="222" fontSize="12" fill="#0f172a">Total + charge = total − charge, so the atom is neutral</text>
      </svg>
    </AnimationFrame>
  );
}
