import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Saturated solution: salt dissolves until no more can, then settles; heating lets more dissolve. */
export function SaturatedSolution() {
  return (
    <AnimationFrame
      title="Saturated solutions and solubility"
      caption="Salt added to water dissolves at first. Keep adding, and a point comes when no more dissolves at that temperature and crystals settle at the bottom: the solution is saturated. Solubility is the most solute that dissolves in 100 g of water at a given temperature. Heating usually lets more dissolve."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated salt dissolving until the solution is saturated, then heating" className="h-auto w-full">
        <style>{`
          .st-anim .ss-drop { animation: ss-drop 10s infinite; }
          .st-anim .ss-pile { animation: ss-pile 10s infinite; }
          .st-anim .ss-flame { animation: ss-flame 10s infinite; }
          .st-anim .ss-t1 { animation: ss-t1 10s infinite; }
          .st-anim .ss-t2 { animation: ss-t2 10s infinite; }
          .st-anim .ss-t3 { animation: ss-t3 10s infinite; }
          .st-anim .ss-tint { animation: ss-tint 10s infinite; }
          @keyframes ss-drop {
            0%, 4% { transform: translateY(0); opacity: 0; } 6% { opacity: 1; } 12% { transform: translateY(80px); opacity: 0; }
            20% { transform: translateY(0); opacity: 0; } 22% { opacity: 1; } 28% { transform: translateY(80px); opacity: 0; }
            36% { transform: translateY(0); opacity: 0; } 38% { opacity: 1; } 46% { transform: translateY(120px); opacity: 1; } 47%, 100% { opacity: 0; transform: translateY(120px); }
          }
          @keyframes ss-pile { 0%, 44% { opacity: 0; } 48%, 72% { opacity: 1; } 84%, 100% { opacity: 0; } }
          @keyframes ss-tint { 0% { opacity: .2; } 40% { opacity: .7; } 100% { opacity: .85; } }
          ${stage("ss-flame", 64)}
          ${stage("ss-t1", 0, 38)}
          ${stage("ss-t2", 42, 62)}
          ${stage("ss-t3", 66)}
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f8fafc" />
        <text x="140" y="34" fontSize="26">🥄</text>
        <g className="ss-drop">
          {[[0, 0], [8, 4], [-6, 6], [4, 10], [-2, 2]].map(([dx, dy], i) => (
            <rect key={i} x={160 + dx} y={50 + dy} width="5" height="5" fill="#fff" stroke="#64748b" />
          ))}
        </g>
        <path d="M110 70 v120 q0 12 12 12 h96 q12 0 12 -12 v-120" fill="none" stroke="#475569" strokeWidth="3" />
        <rect x="112" y="100" width="116" height="100" rx="8" fill="#93c5fd" opacity=".6" />
        <rect className="ss-tint" x="112" y="100" width="116" height="100" rx="8" fill="#e0f2fe" opacity=".85" />
        <g className="ss-pile" opacity="0">
          <path d="M136 200 q34 -22 68 0 Z" fill="#f8fafc" stroke="#64748b" />
        </g>
        <g className="ss-flame">
          <path className="flame" d="M170 240 q-12 -14 0 -30 q12 16 0 30 Z" fill="#f97316" />
          <rect x="160" y="238" width="20" height="8" fill="#334155" />
        </g>
        <text className="ss-t1" x="250" y="110" fontSize="12" fill="#0f172a" opacity="0">Salt dissolves…</text>
        <text className="ss-t2" x="250" y="110" fontSize="12" fontWeight="600" fill="#b91c1c" opacity="0">No more dissolves:</text>
        <text className="ss-t2" x="250" y="126" fontSize="12" fill="#b91c1c" opacity="0">saturated solution</text>
        <text className="ss-t3" x="250" y="110" fontSize="12" fontWeight="600" fill="#c2410c">Heat it: more dissolves</text>
        <text className="ss-t3" x="250" y="126" fontSize="12" fill="#c2410c">(solubility rises with</text>
        <text className="ss-t3" x="250" y="142" fontSize="12" fill="#c2410c">temperature)</text>
      </svg>
    </AnimationFrame>
  );
}
