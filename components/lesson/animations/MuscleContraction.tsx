import { AnimationFrame } from "./AnimationFrame";

/** Muscles work in pairs at a joint: the biceps contracts to bend the elbow, the triceps to straighten it. */
export function MuscleContraction() {
  return (
    <AnimationFrame
      title="Muscles move a joint"
      caption="Muscles can only pull, so they work in pairs. When the biceps contracts (gets shorter and fatter), it pulls the forearm up and the elbow bends. When the triceps contracts, the arm straightens again. Tendons join muscles to bones; the elbow is a hinge joint."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated arm bending at the elbow as the biceps contracts" className="h-auto w-full">
        <style>{`
          .st-anim .mc-fore { transform-box: view-box; transform-origin: 240px 150px; animation: mc-fore 4s ease-in-out infinite; }
          .st-anim .mc-bi { transform-box: fill-box; transform-origin: 0% 50%; animation: mc-bi 4s ease-in-out infinite; }
          .st-anim .mc-tri { transform-box: fill-box; transform-origin: 0% 50%; animation: mc-tri 4s ease-in-out infinite; }
          @keyframes mc-fore { 0%, 10% { transform: rotate(0deg); } 45%, 60% { transform: rotate(-70deg); } 95%, 100% { transform: rotate(0deg); } }
          @keyframes mc-bi { 0%, 10% { transform: scale(1, 1); } 45%, 60% { transform: scale(.8, 1.45); } 95%, 100% { transform: scale(1, 1); } }
          @keyframes mc-tri { 0%, 10% { transform: scale(1, 1.3); } 45%, 60% { transform: scale(1.04, .85); } 95%, 100% { transform: scale(1, 1.3); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#fff7ed" />
        <circle cx="70" cy="150" r="16" fill="#e7e5e4" stroke="#78716c" strokeWidth="2" />
        <rect x="70" y="144" width="170" height="12" rx="6" fill="#e7e5e4" stroke="#78716c" strokeWidth="2" />
        <ellipse className="mc-bi" cx="152" cy="131" rx="72" ry="13" fill="#f87171" stroke="#b91c1c" strokeWidth="2" />
        <ellipse className="mc-tri" cx="140" cy="170" rx="74" ry="11" fill="#fdba74" stroke="#c2410c" strokeWidth="2" />
        <g className="mc-fore">
          <rect x="240" y="144" width="150" height="12" rx="6" fill="#e7e5e4" stroke="#78716c" strokeWidth="2" />
          <circle cx="398" cy="150" r="14" fill="#fed7aa" stroke="#c2410c" strokeWidth="2" />
          <line x1="232" y1="133" x2="262" y2="144" stroke="#b91c1c" strokeWidth="3" />
        </g>
        <circle cx="240" cy="150" r="10" fill="#a8a29e" stroke="#57534e" strokeWidth="2" />
        <text x="120" y="108" fontSize="13" fontWeight="600" fill="#b91c1c">Biceps</text>
        <text x="110" y="204" fontSize="13" fontWeight="600" fill="#c2410c">Triceps</text>
        <text x="226" y="216" fontSize="12" fill="#44403c">Elbow (hinge joint)</text>
        <text x="20" y="28" fontSize="12" fill="#0f172a">Biceps contracts → forearm lifts</text>
        <text x="20" y="44" fontSize="12" fill="#0f172a">Triceps contracts → arm straightens</text>
      </svg>
    </AnimationFrame>
  );
}
