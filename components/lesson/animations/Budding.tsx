import { AnimationFrame } from "./AnimationFrame";

/** Budding: a small bud grows out of a yeast cell, gets a nucleus and breaks off as a new cell. */
export function Budding() {
  return (
    <AnimationFrame
      title="Budding"
      caption="A small bulge (bud) grows out of the parent cell. The nucleus divides and one copy moves into the bud. The bud grows and finally breaks away as a new organism, the same as its parent."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of budding in yeast" className="h-auto w-full">
        <style>{`
          .st-anim .bd-bud { transform-box: fill-box; transform-origin: 0% 50%; animation: bd-grow 8s ease-out infinite; }
          .st-anim .bd-nuc { animation: bd-nuc 8s ease-in-out infinite; }
          @keyframes bd-grow { 0% { transform: scale(0) translateX(0); } 50% { transform: scale(1) translateX(0); } 75% { transform: scale(1) translateX(0); } 100% { transform: scale(1) translateX(60px); } }
          @keyframes bd-nuc { 0%, 30% { transform: translateX(0); opacity: 0; } 35% { opacity: 1; } 60%, 75% { transform: translateX(110px); opacity: 1; } 100% { transform: translateX(170px); opacity: 1; } }
        `}</style>
        <ellipse cx="150" cy="125" rx="80" ry="65" fill="#fef9c3" stroke="#a16207" strokeWidth="3" />
        <circle cx="140" cy="125" r="14" fill="#a16207" opacity=".7" />
        <g className="bd-bud">
          <ellipse cx="270" cy="125" rx="45" ry="38" fill="#fef9c3" stroke="#a16207" strokeWidth="3" />
        </g>
        <circle className="bd-nuc" cx="160" cy="125" r="9" fill="#a16207" opacity=".7" />
        <text x="100" y="220" fontSize="12" fill="#0f172a">Parent cell</text>
        <text x="270" y="60" fontSize="12" fill="#a16207">Bud grows and</text>
        <text x="270" y="74" fontSize="12" fill="#a16207">breaks away</text>
      </svg>
    </AnimationFrame>
  );
}
