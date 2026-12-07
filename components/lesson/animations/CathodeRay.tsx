import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Discovery of the electron: cathode rays travel in straight lines and bend towards a positive plate. */
export function CathodeRay() {
  return (
    <AnimationFrame
      title="Discovering the electron"
      caption="In a glass tube with almost no air, a high voltage makes rays flow from the negative plate (cathode). The rays travel in straight lines, and they bend towards a positive plate, so they must be made of negatively charged particles. J.J. Thomson called them electrons; every atom has them."
    >
      <svg viewBox="0 0 420 220" role="img" aria-label="Animated cathode ray tube with a beam bending towards a positive plate" className="h-auto w-full">
        <style>{`
          .st-anim .cr-beam { stroke-dasharray: 4 10; animation: st-flow .6s linear infinite; }
          .st-anim .cr-straight { animation: cr-straight 8s infinite; }
          .st-anim .cr-bent { animation: cr-bent 8s infinite; }
          .st-anim .cr-plates { animation: cr-bent 8s infinite; }
          .st-anim .cr-t1 { animation: cr-straight 8s infinite; }
          ${stage("cr-straight", 0, 45)}
          ${stage("cr-bent", 50)}
        `}</style>
        <rect x="0" y="0" width="420" height="220" fill="#f1f5f9" />
        <rect x="30" y="60" width="360" height="90" rx="45" fill="#e0f2fe" stroke="#64748b" strokeWidth="3" />
        <rect x="52" y="80" width="8" height="50" fill="#1e293b" />
        <text x="40" y="176" fontSize="12" fill="#0f172a">Cathode (−)</text>
        <g className="cr-plates">
          <rect x="200" y="66" width="80" height="6" fill="#dc2626" />
          <text x="226" y="58" fontSize="13" fontWeight="700" fill="#dc2626">+ plate</text>
          <rect x="200" y="138" width="80" height="6" fill="#1d4ed8" />
          <text x="226" y="164" fontSize="13" fontWeight="700" fill="#1d4ed8">− plate</text>
        </g>
        <path className="cr-beam cr-straight" d="M62 105 L380 105" stroke="#16a34a" strokeWidth="4" opacity="0" />
        <path className="cr-beam cr-bent" d="M62 105 L200 105 Q262 104 300 84 L370 72" stroke="#16a34a" strokeWidth="4" fill="none" />
        <circle cx="384" cy="105" r="0" />
        <text className="cr-t1" x="20" y="30" fontSize="13" fill="#0f172a" opacity="0">Rays travel in straight lines from the − end</text>
        <text className="cr-bent" x="20" y="30" fontSize="13" fill="#0f172a">They bend towards + : they carry negative charge</text>
        <text x="130" y="204" fontSize="12" fill="#334155">Glass tube, very little air, high voltage</text>
      </svg>
    </AnimationFrame>
  );
}
