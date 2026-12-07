import { AnimationFrame } from "./AnimationFrame";

/** A magnetic compass needle swings and settles pointing north–south. */
export function Compass() {
  return (
    <AnimationFrame
      title="How a compass finds north"
      caption="A compass needle is a small, light magnet that can turn freely. The Earth behaves like a giant magnet, so the needle swings and then settles pointing north–south. Explorers and scientists use it to find direction; a magnifying glass, another simple tool, helps us see small details."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated compass needle swinging and settling to point north" className="h-auto w-full">
        <style>{`
          .st-anim .co-needle { transform-box: view-box; transform-origin: 210px 120px; animation: co-swing 5s ease-out infinite; }
          @keyframes co-swing { 0% { transform: rotate(110deg); } 15% { transform: rotate(-60deg); } 30% { transform: rotate(35deg); } 45% { transform: rotate(-18deg); } 60% { transform: rotate(8deg); } 72% { transform: rotate(-3deg); } 82%, 100% { transform: rotate(0deg); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f8fafc" />
        <circle cx="210" cy="120" r="100" fill="#fef3c7" stroke="#92400e" strokeWidth="6" />
        <circle cx="210" cy="120" r="86" fill="#fffbeb" stroke="#d97706" />
        {[["N", 210, 50], ["S", 210, 200], ["E", 284, 126], ["W", 136, 126]].map(([t, x, y]) => (
          <text key={t as string} x={x as number} y={y as number} fontSize="18" fontWeight="700" textAnchor="middle" fill={t === "N" ? "#dc2626" : "#334155"}>{t}</text>
        ))}
        <g className="co-needle">
          <path d="M210 120 L200 120 L210 58 L220 120 Z" fill="#dc2626" />
          <path d="M210 120 L200 120 L210 182 L220 120 Z" fill="#475569" />
        </g>
        <circle cx="210" cy="120" r="6" fill="#0f172a" />
        <text x="330" y="60" fontSize="12" fill="#0f172a">Red end</text>
        <text x="330" y="76" fontSize="12" fill="#0f172a">points north</text>
      </svg>
    </AnimationFrame>
  );
}
