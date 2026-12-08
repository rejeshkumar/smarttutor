import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Apical meristem: cells at the tip keep dividing, so a shoot grows taller and a root grows deeper. */
export function MeristemGrowth() {
  return (
    <AnimationFrame
      title="Growth at the tips (meristem)"
      caption="Meristematic tissue is made of small cells that keep dividing. Apical meristem at the tips of shoots and roots makes them grow longer. Lateral meristem makes the stem thicker, and intercalary meristem (at the base of leaves and nodes) adds length in between."
    >
      <svg viewBox="0 0 420 260" role="img" aria-label="Animated shoot and root growing from dividing cells at their tips" className="h-auto w-full">
        <style>{`
          .st-anim .mg-shoot { transform-box: fill-box; transform-origin: 50% 100%; animation: mg-shoot 6s ease-in-out infinite; }
          .st-anim .mg-root { transform-box: fill-box; transform-origin: 50% 0%; animation: mg-root 6s ease-in-out infinite; }
          .st-anim .mg-tip { animation: mg-tip 6s ease-in-out infinite; }
          .st-anim .mg-rtip { animation: mg-rtip 6s ease-in-out infinite; }
          .st-anim .mg-cell { transform-box: fill-box; transform-origin: center; animation: mg-cell 1s ease-in-out infinite alternate; }
          .st-anim .mg-leaf2 { animation: mg-leaf2 6s infinite; }
          @keyframes mg-shoot { 0% { transform: scaleY(.45); } 85%, 100% { transform: scaleY(1); } }
          @keyframes mg-root { 0% { transform: scaleY(.5); } 85%, 100% { transform: scaleY(1); } }
          @keyframes mg-tip { 0% { transform: translateY(66px); } 85%, 100% { transform: translateY(0); } }
          @keyframes mg-rtip { 0% { transform: translateY(-30px); } 85%, 100% { transform: translateY(0); } }
          @keyframes mg-cell { from { transform: scale(1); } to { transform: scale(1.15); } }
          ${stage("mg-leaf2", 55)}
        `}</style>
        <rect x="0" y="0" width="420" height="160" fill="#f0f9ff" />
        <rect x="0" y="160" width="420" height="100" fill="#d6c5a8" />
        <rect className="mg-shoot" x="124" y="40" width="12" height="120" fill="#22c55e" />
        <rect className="mg-root" x="125" y="160" width="10" height="60" fill="#a16207" />
        <path d="M130 130 C100 120 92 104 96 96 C112 100 126 112 130 130 Z M130 130 C160 120 168 104 164 96 C148 100 134 112 130 130 Z" fill="#4ade80" stroke="#15803d" />
        <path className="mg-leaf2" d="M130 86 C104 78 98 64 102 58 C116 62 128 72 130 86 Z M130 86 C156 78 162 64 158 58 C144 62 132 72 130 86 Z" fill="#4ade80" stroke="#15803d" />
        <g className="mg-tip">
          {[[-8, 34], [0, 30], [8, 34], [-4, 40], [4, 40]].map(([dx, y], i) => (
            <circle key={i} className="mg-cell" cx={130 + dx} cy={y} r="4.5" fill="#fde047" stroke="#a16207" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </g>
        <g className="mg-rtip">
          {[[-4, 222], [4, 222], [0, 228]].map(([dx, y], i) => (
            <circle key={i} className="mg-cell" cx={130 + dx} cy={y} r="4" fill="#fde047" stroke="#a16207" style={{ animationDelay: `${i * 0.25}s` }} />
          ))}
        </g>
        <line x1="148" y1="34" x2="196" y2="34" stroke="#64748b" />
        <text x="200" y="30" fontSize="13" fontWeight="600" fill="#854d0e">Apical meristem</text>
        <text x="200" y="46" fontSize="12" fill="#334155">cells divide, shoot grows up ↑</text>
        <line x1="148" y1="226" x2="196" y2="226" stroke="#64748b" />
        <text x="200" y="222" fontSize="13" fontWeight="600" fill="#854d0e">Root tip meristem</text>
        <text x="200" y="238" fontSize="12" fill="#422006">root grows deeper ↓</text>
        <text x="200" y="110" fontSize="12" fill="#14532d">New leaves form as it grows</text>
      </svg>
    </AnimationFrame>
  );
}
