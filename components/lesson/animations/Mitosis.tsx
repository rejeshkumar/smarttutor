import { AnimationFrame } from "./AnimationFrame";

/** Mitosis: chromosomes copy, line up, pull apart and the cell splits into two identical cells. */
export function Mitosis() {
  return (
    <AnimationFrame
      title="Cell division (mitosis)"
      caption="Before dividing, the cell copies its chromosomes. The copies line up in the middle, are pulled to opposite ends, and the cell pinches into two. Each new cell gets the same set of chromosomes as the parent."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of a cell dividing by mitosis" className="h-auto w-full">
        <style>{`
          .st-anim .mi-left { animation: mi-left 8s ease-in-out infinite; }
          .st-anim .mi-right { animation: mi-right 8s ease-in-out infinite; }
          .st-anim .mi-pinch { transform-box: fill-box; transform-origin: center; animation: mi-pinch 8s ease-in-out infinite; }
          .st-anim .mi-whole { animation: mi-whole 8s ease-in-out infinite; }
          .st-anim .mi-split { animation: mi-split 8s ease-in-out infinite; }
          @keyframes mi-left { 0%, 30% { transform: translateX(0); } 60%, 100% { transform: translateX(-70px); } }
          @keyframes mi-right { 0%, 30% { transform: translateX(0); } 60%, 100% { transform: translateX(70px); } }
          @keyframes mi-whole { 0%, 62% { opacity: 1; } 70%, 100% { opacity: 0; } }
          @keyframes mi-split { 0%, 62% { opacity: 0; } 70%, 100% { opacity: 1; } }
        `}</style>
        <ellipse className="mi-whole" cx="210" cy="125" rx="130" ry="80" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
        <g className="mi-split">
          <ellipse cx="140" cy="125" rx="70" ry="72" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
          <ellipse cx="280" cy="125" rx="70" ry="72" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
        </g>
        <g className="mi-left">
          <rect x="198" y="88" width="8" height="26" rx="4" fill="#7c3aed" />
          <rect x="198" y="132" width="8" height="26" rx="4" fill="#0891b2" />
        </g>
        <g className="mi-right">
          <rect x="214" y="88" width="8" height="26" rx="4" fill="#7c3aed" />
          <rect x="214" y="132" width="8" height="26" rx="4" fill="#0891b2" />
        </g>
        <text x="20" y="30" fontSize="12" fill="#0f172a">1. Chromosomes copied and lined up</text>
        <text x="20" y="232" fontSize="12" fill="#0f172a">2. Copies pulled apart</text>
        <text x="250" y="232" fontSize="12" fill="#be185d">3. Two identical cells</text>
      </svg>
    </AnimationFrame>
  );
}
