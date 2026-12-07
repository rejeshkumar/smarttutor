import { AnimationFrame } from "./AnimationFrame";

/** Separating funnel: oil floats on water; opening the tap lets the lower water layer drain out first. */
export function SeparatingFunnel() {
  return (
    <AnimationFrame
      title="Separating funnel"
      caption="Oil and water don't mix, so they form two layers. Oil is lighter and floats on top. When the tap is opened, the heavier water at the bottom drains out first. The tap is closed just as the oil reaches it."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of a separating funnel" className="h-auto w-full">
        <defs>
          <clipPath id="sf-body">
            <path d="M160 30 L260 30 L260 110 L214 170 L206 170 L160 110 Z" />
          </clipPath>
        </defs>
        <style>{`
          .st-anim .sf-water { transform-box: view-box; transform-origin: 210px 170px; animation: sf-drain 8s ease-in infinite; }
          .st-anim .sf-oil { animation: sf-sink 8s ease-in infinite; }
          .st-anim .sf-drip { --fall: 40px; animation: st-drop 1s ease-in infinite; }
          .st-anim .sf-catch { transform-box: fill-box; transform-origin: 50% 100%; animation: sf-fill 8s ease-in infinite; }
          @keyframes sf-drain { 0%, 10% { transform: scaleY(1); } 85%, 100% { transform: scaleY(.05); } }
          @keyframes sf-sink { 0%, 10% { transform: translateY(0); } 85%, 100% { transform: translateY(66px); } }
          @keyframes sf-fill { 0%, 10% { transform: scaleY(.05); } 85%, 100% { transform: scaleY(1); } }
        `}</style>
        <g clipPath="url(#sf-body)">
          <rect className="sf-water" x="150" y="100" width="120" height="70" fill="#38bdf8" opacity=".75" />
          <rect className="sf-oil" x="150" y="60" width="120" height="40" fill="#facc15" opacity=".8" />
        </g>
        <path d="M160 30 L260 30 L260 110 L214 170 L206 170 L160 110 Z" fill="none" stroke="#334155" strokeWidth="2" />
        <rect x="206" y="170" width="8" height="34" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect x="196" y="180" width="28" height="8" rx="2" fill="#475569" />
        <circle className="sf-drip" cx="210" cy="208" r="3" fill="#0ea5e9" />
        <circle className="sf-drip" cx="210" cy="208" r="3" fill="#0ea5e9" style={{ animationDelay: ".5s" }} />
        {/* beaker */}
        <path d="M170 214 L173 246 L247 246 L250 214" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect className="sf-catch" x="174" y="226" width="72" height="19" fill="#38bdf8" opacity=".75" />
        {/* labels */}
        <text x="276" y="80" fontSize="12" fill="#a16207">Oil: lighter, floats</text>
        <text x="276" y="130" fontSize="12" fill="#0369a1">Water: heavier, sinks</text>
        <text x="20" y="188" fontSize="12" fill="#0f172a">Tap opened:</text>
        <text x="20" y="202" fontSize="12" fill="#0f172a">water drains first</text>
      </svg>
    </AnimationFrame>
  );
}
