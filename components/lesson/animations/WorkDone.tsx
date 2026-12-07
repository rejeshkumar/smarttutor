import { AnimationFrame } from "./AnimationFrame";

/** Work = force × displacement: positive, negative and zero work. */
export function WorkDone() {
  return (
    <AnimationFrame
      title="When is work done?"
      caption="In science, work is done only when a force moves something: work = force × displacement (in the direction of the force), measured in joules. Pushing a box forward is positive work. Friction acts against the motion, so it does negative work. Carrying a bag straight across a room, your upward force does zero work, since the bag doesn't move up."
    >
      <svg viewBox="0 0 420 270" role="img" aria-label="Animated examples of positive, negative and zero work" className="h-auto w-full">
        <style>{`
          .st-anim .wd-move { animation: wd-move 4s ease-in-out infinite; }
          @keyframes wd-move { 0%, 10% { transform: translateX(-120px); } 80%, 100% { transform: translateX(0); } }
        `}</style>
        <rect x="0" y="0" width="420" height="270" fill="#f8fafc" />
        {/* positive */}
        <rect x="0" y="0" width="420" height="88" fill="#f0fdf4" />
        <line x1="10" y1="72" x2="410" y2="72" stroke="#94a3b8" strokeWidth="2" />
        <g className="wd-move">
          <rect x="200" y="40" width="40" height="32" fill="#fbbf24" stroke="#92400e" />
          <path d="M150 56 h44" stroke="#16a34a" strokeWidth="4" markerEnd="url(#wd-g)" />
          <text x="150" y="50" fontSize="11" fill="#15803d">Push</text>
        </g>
        <path d="M250 84 h120" stroke="#0f172a" strokeWidth="1.5" markerEnd="url(#wd-k)" />
        <text x="276" y="66" fontSize="11" fill="#0f172a">moves this way</text>
        <text x="12" y="18" fontSize="13" fontWeight="700" fill="#15803d">Positive work</text>
        <text x="12" y="34" fontSize="11" fill="#166534">force and motion same way</text>
        {/* negative */}
        <rect x="0" y="90" width="420" height="88" fill="#fef2f2" />
        <line x1="10" y1="162" x2="410" y2="162" stroke="#94a3b8" strokeWidth="2" />
        <g className="wd-move">
          <rect x="200" y="130" width="40" height="32" fill="#fbbf24" stroke="#92400e" />
          <path d="M198 158 h-36" stroke="#dc2626" strokeWidth="4" markerEnd="url(#wd-r)" />
          <text x="154" y="150" fontSize="11" fill="#b91c1c">Friction</text>
        </g>
        <path d="M250 174 h120" stroke="#0f172a" strokeWidth="1.5" markerEnd="url(#wd-k)" />
        <text x="12" y="108" fontSize="13" fontWeight="700" fill="#b91c1c">Negative work</text>
        <text x="12" y="124" fontSize="11" fill="#991b1b">force against the motion</text>
        {/* zero */}
        <rect x="0" y="180" width="420" height="90" fill="#eff6ff" />
        <line x1="10" y1="256" x2="410" y2="256" stroke="#94a3b8" strokeWidth="2" />
        <g className="wd-move">
          <circle cx="226" cy="206" r="9" fill="#fcd34d" />
          <rect x="220" y="215" width="12" height="26" rx="4" fill="#3b82f6" />
          <path d="M222 241 l-6 15 M230 241 l6 15" stroke="#1e3a8a" strokeWidth="3" />
          <rect x="236" y="224" width="16" height="18" fill="#a855f7" />
          <path d="M260 244 v-26" stroke="#2563eb" strokeWidth="3" markerEnd="url(#wd-b)" />
          <text x="264" y="226" fontSize="10" fill="#1d4ed8">lift force</text>
        </g>
        <text x="12" y="198" fontSize="13" fontWeight="700" fill="#1d4ed8">Zero work</text>
        <text x="12" y="214" fontSize="11" fill="#1e40af">force at right angles</text>
        <text x="12" y="228" fontSize="11" fill="#1e40af">to the motion</text>
        <defs>
          <marker markerUnits="userSpaceOnUse" id="wd-g" markerWidth="10" markerHeight="10" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#16a34a" /></marker>
          <marker markerUnits="userSpaceOnUse" id="wd-r" markerWidth="10" markerHeight="10" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#dc2626" /></marker>
          <marker markerUnits="userSpaceOnUse" id="wd-b" markerWidth="10" markerHeight="10" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#2563eb" /></marker>
          <marker markerUnits="userSpaceOnUse" id="wd-k" markerWidth="10" markerHeight="10" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#0f172a" /></marker>
        </defs>
      </svg>
    </AnimationFrame>
  );
}
