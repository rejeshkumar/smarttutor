import { AnimationFrame } from "./AnimationFrame";

/** Inclined plane: a ramp lets a smaller force lift a load, over a longer distance. */
export function InclinedPlane() {
  return (
    <AnimationFrame
      title="Inclined plane (ramp)"
      caption="Lifting a heavy box straight up needs a big force. Pushing it up a ramp to the same height needs a smaller force, but you push it over a longer distance. A ramp is a simple machine: it makes the work easier, not less. Mechanical advantage = load ÷ effort."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated box lifted straight up compared with pushed up a ramp" className="h-auto w-full">
        <style>{`
          .st-anim .ip-lift { animation: ip-lift 4s ease-in-out infinite; }
          .st-anim .ip-ramp { animation: ip-ramp 4s ease-in-out infinite; }
          @keyframes ip-lift { 0%, 10% { transform: translateY(100px); } 80%, 100% { transform: translateY(0); } }
          @keyframes ip-ramp { 0%, 10% { transform: translate(-160px, 80px); } 80%, 100% { transform: translate(0, 0); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f8fafc" />
        <line x1="0" y1="200" x2="420" y2="200" stroke="#64748b" strokeWidth="3" />
        <rect x="70" y="100" width="40" height="100" fill="#cbd5e1" />
        <g className="ip-lift">
          <rect x="74" y="70" width="32" height="30" fill="#f59e0b" stroke="#92400e" />
          <path d="M90 66 v-36" stroke="#dc2626" strokeWidth="6" markerEnd="url(#ip-r)" />
        </g>
        <text x="14" y="222" fontSize="12" fill="#991b1b">Straight up: big force,</text>
        <text x="14" y="236" fontSize="12" fill="#991b1b">short distance</text>
        <path d="M180 200 L380 200 L380 100 Z" fill="#d6d3d1" stroke="#78716c" />
        <rect x="380" y="100" width="40" height="100" fill="#cbd5e1" />
        <g className="ip-ramp">
          <g transform="rotate(-26.6 357 101)">
            <rect x="341" y="86" width="32" height="30" fill="#f59e0b" stroke="#92400e" />
            <path d="M311 101 h26" stroke="#16a34a" strokeWidth="3.5" markerEnd="url(#ip-g)" />
          </g>
        </g>
        <text x="200" y="222" fontSize="12" fill="#166534">Up a ramp: small force,</text>
        <text x="200" y="236" fontSize="12" fill="#166534">longer distance</text>
        <text x="150" y="40" fontSize="12" fill="#0f172a">Same height reached either way</text>
        <defs>
          <marker markerUnits="userSpaceOnUse" id="ip-r" markerWidth="10" markerHeight="10" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#dc2626" /></marker>
          <marker markerUnits="userSpaceOnUse" id="ip-g" markerWidth="10" markerHeight="10" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#16a34a" /></marker>
        </defs>
      </svg>
    </AnimationFrame>
  );
}
