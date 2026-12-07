import { AnimationFrame } from "./AnimationFrame";

/** Lever: a small effort far from the fulcrum lifts a heavy load close to it. */
export function Lever() {
  return (
    <AnimationFrame
      title="Lever"
      caption="A lever is a rigid bar that turns about a fixed point, the fulcrum. Pushing down far from the fulcrum (long effort arm) lifts a heavy load near it (short load arm). The effort moves further, but you need much less force: that's the mechanical advantage."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated lever lifting a load" className="h-auto w-full">
        <style>{`
          .st-anim .lv-bar { transform-origin: 140px 160px; animation: lv-tip 4s ease-in-out infinite alternate; }
          @keyframes lv-tip { from { transform: rotate(-8deg); } to { transform: rotate(10deg); } }
        `}</style>
        <path d="M140 160 L120 200 L160 200 Z" fill="#475569" />
        <rect x="0" y="200" width="420" height="10" fill="#cbd5e1" />
        <g className="lv-bar">
          <rect x="40" y="154" width="340" height="10" rx="3" fill="#a16207" />
          <rect x="44" y="110" width="56" height="44" rx="4" fill="#64748b" />
          <text x="54" y="138" fontSize="13" fill="#fff">Load</text>
          <line x1="360" y1="100" x2="360" y2="146" stroke="#16a34a" strokeWidth="5" />
          <path d="M352 140 l8 12 l8 -12 z" fill="#16a34a" />
          <text x="330" y="92" fontSize="12" fill="#15803d">Small effort</text>
        </g>
        <text x="122" y="226" fontSize="12" fill="#0f172a">Fulcrum</text>
        <text x="40" y="246" fontSize="12" fill="#0f172a">Short load arm</text>
        <text x="220" y="246" fontSize="12" fill="#0f172a">Long effort arm</text>
      </svg>
    </AnimationFrame>
  );
}
