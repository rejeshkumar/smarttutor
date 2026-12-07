import { AnimationFrame } from "./AnimationFrame";

/** Newton's third law: a balloon pushes air backwards, the air pushes the balloon forwards. */
export function ActionReaction() {
  return (
    <AnimationFrame
      title="Action and reaction"
      caption="The balloon pushes air out backwards (action). The air pushes the balloon forwards with an equal force (reaction), so the balloon races along the string. Rockets move the same way, pushing hot gases out of their engines."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated balloon rocket showing action and reaction" className="h-auto w-full">
        <style>{`
          .st-anim .ar-balloon { animation: ar-go 4s ease-in infinite; }
          .st-anim .ar-puff { animation: ar-puff .6s linear infinite; }
          @keyframes ar-go { 0%, 10% { transform: translateX(0); } 90%, 100% { transform: translateX(220px); } }
          @keyframes ar-puff { from { transform: translateX(0); opacity: .9; } to { transform: translateX(-40px); opacity: 0; } }
        `}</style>
        <line x1="10" y1="90" x2="410" y2="90" stroke="#94a3b8" strokeWidth="2" />
        <g className="ar-balloon">
          <rect x="88" y="84" width="20" height="10" fill="#fde68a" />
          <ellipse cx="100" cy="112" rx="44" ry="26" fill="#ef4444" />
          <path d="M56 112 l-8 -6 l0 12 z" fill="#b91c1c" />
          {[0, 1, 2].map((i) => (
            <circle key={i} className="ar-puff" cx="44" cy={108 + i * 4} r="4" fill="#cbd5e1" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
          <line x1="150" y1="112" x2="186" y2="112" stroke="#16a34a" strokeWidth="4" />
          <path d="M186 106 l10 6 l-10 6 z" fill="#16a34a" />
        </g>
        <text x="20" y="210" fontSize="12" fill="#64748b">Action: balloon pushes air backwards (grey puffs)</text>
        <text x="20" y="228" fontSize="12" fill="#16a34a">Reaction: air pushes balloon forwards (green arrow)</text>
      </svg>
    </AnimationFrame>
  );
}
