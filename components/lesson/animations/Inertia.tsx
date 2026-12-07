import { AnimationFrame } from "./AnimationFrame";

/** Inertia: flick the card away and the coin, which was at rest, stays at rest and drops into the glass. */
export function Inertia() {
  return (
    <AnimationFrame
      title="Inertia (Newton's first law)"
      caption="A coin rests on a card over a glass. Flick the card away quickly and the coin doesn't go with it: an object at rest stays at rest unless a force acts on it. With the card gone, gravity pulls the coin straight down into the glass."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated coin and card showing inertia" className="h-auto w-full">
        <style>{`
          .st-anim .in-card { animation: in-flick 5s ease-in infinite; }
          .st-anim .in-coin { animation: in-drop 5s ease-in infinite; }
          .st-anim .in-finger { animation: in-finger 5s ease-in infinite; }
          @keyframes in-flick { 0%, 30% { transform: translateX(0); } 40%, 100% { transform: translateX(260px); opacity: 1; } }
          @keyframes in-drop { 0%, 38% { transform: translateY(0); } 55%, 100% { transform: translateY(98px); } }
          @keyframes in-finger { 0%, 22% { transform: translateX(0); } 30% { transform: translateX(40px); } 40%, 100% { transform: translateX(40px); opacity: 0; } }
          @media (prefers-reduced-motion: reduce) { .st-anim .in-coin { transform: translateY(98px); } .st-anim .in-card { opacity: 0; } }
        `}</style>
        <path d="M150 110 L160 230 L260 230 L270 110" fill="#f0f9ff" stroke="#334155" strokeWidth="3" />
        <rect className="in-card" x="130" y="100" width="160" height="8" fill="#f97316" />
        <ellipse className="in-coin" cx="210" cy="94" rx="18" ry="6" fill="#facc15" stroke="#a16207" strokeWidth="2" />
        <g className="in-finger">
          <rect x="60" y="96" width="60" height="16" rx="8" fill="#fcd34d" />
        </g>
        <text x="280" y="70" fontSize="12" fill="#0f172a">Card flicked away</text>
        <text x="280" y="180" fontSize="12" fill="#0f172a">Coin stays put,</text>
        <text x="280" y="194" fontSize="12" fill="#0f172a">then drops in</text>
      </svg>
    </AnimationFrame>
  );
}
