import { AnimationFrame } from "./AnimationFrame";

const IRON = [
  [150, 196], [178, 204], [206, 194], [236, 202], [262, 196], [192, 210], [250, 210],
];
const SAND = [
  [140, 206], [164, 212], [186, 198], [214, 208], [228, 196], [244, 214], [274, 206], [158, 198], [220, 214], [268, 214],
];

/** Magnetic separation: a magnet pulls iron filings out of sand. */
export function MagneticSeparation() {
  return (
    <AnimationFrame
      title="Magnetic separation"
      caption="A magnet is brought close to a mixture of iron filings and sand. Iron is pulled up to the magnet, but sand is not magnetic, so it stays in the dish. This works whenever only one part of a mixture is magnetic."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of a magnet separating iron filings from sand" className="h-auto w-full">
        <style>{`
          .st-anim .mg-magnet { animation: mg-lower 6s ease-in-out infinite; }
          .st-anim .mg-iron { animation: mg-lift 6s ease-in-out infinite; }
          @keyframes mg-lower { 0% { transform: translateY(-30px); } 30%, 100% { transform: translateY(0); } }
          @keyframes mg-lift { 0%, 35% { transform: translate(0, 0); } 70%, 100% { transform: translate(var(--dx), var(--dy)); } }
          @media (prefers-reduced-motion: reduce) { .st-anim .mg-iron { transform: translate(var(--dx), var(--dy)); } }
        `}</style>
        {/* magnet */}
        <g className="mg-magnet">
          <path d="M170 40 L170 100 Q170 130 210 130 Q250 130 250 100 L250 40 L230 40 L230 100 Q230 112 210 112 Q190 112 190 100 L190 40 Z" fill="#dc2626" />
          <rect x="170" y="40" width="20" height="16" fill="#cbd5e1" />
          <rect x="230" y="40" width="20" height="16" fill="#cbd5e1" />
        </g>
        {/* dish */}
        <path d="M120 190 Q210 240 300 190 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        {SAND.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#d6a85c" />
        ))}
        {IRON.map(([x, y], i) => (
          <rect
            key={i}
            className="mg-iron"
            x={x}
            y={y}
            width="7"
            height="3"
            fill="#334155"
            style={{ ["--dx" as string]: `${(i % 2 ? 240 : 180) - x}px`, ["--dy" as string]: `${132 + (i % 3) * 4 - y}px`, animationDelay: `${i * 0.08}s` }}
          />
        ))}
        {/* labels */}
        <text x="270" y="80" fontSize="12" fill="#b91c1c">Magnet</text>
        <text x="270" y="140" fontSize="12" fill="#334155">Iron filings are</text>
        <text x="270" y="154" fontSize="12" fill="#334155">pulled up</text>
        <text x="20" y="222" fontSize="12" fill="#a16207">Sand stays behind</text>
      </svg>
    </AnimationFrame>
  );
}
