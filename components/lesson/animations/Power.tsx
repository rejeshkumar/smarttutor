import { AnimationFrame } from "./AnimationFrame";

function Stairs({ x }: { x: number }) {
  return (
    <path
      d={`M${x} 200 ${"h30 v-30 ".repeat(5)}h30 V200 Z`}
      fill="#e2e8f0"
      stroke="#64748b"
    />
  );
}

/** Power = work ÷ time: two people do the same work climbing stairs, the faster one has more power. */
export function Power() {
  return (
    <AnimationFrame
      title="Power: how fast work is done"
      caption="Two children of the same weight climb the same stairs, so they do the same work. A takes 5 seconds and B takes 10 seconds, so A has twice the power. Power = work ÷ time, measured in watts (1 W = 1 J per second). 1 horsepower is about 746 W."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated race up the stairs: same work, different power" className="h-auto w-full">
        <style>{`
          .st-anim .pw-a { animation: pw-climb 5s linear infinite; }
          .st-anim .pw-b { animation: pw-climb 10s linear infinite; }
          @keyframes pw-climb { 0% { transform: translate(-150px, 150px); } 10% { transform: translate(-150px, 150px); } 90%, 100% { transform: translate(0, 0); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#fefce8" />
        <Stairs x={10} />
        <Stairs x={220} />
        <g className="pw-a">
          <circle cx="175" cy="16" r="8" fill="#fcd34d" />
          <rect x="169" y="24" width="12" height="18" rx="4" fill="#ef4444" />
          <path d="M171 42 l-4 8 M179 42 l4 8" stroke="#7f1d1d" strokeWidth="3" />
        </g>
        <g className="pw-b">
          <circle cx="385" cy="16" r="8" fill="#fcd34d" />
          <rect x="379" y="24" width="12" height="18" rx="4" fill="#3b82f6" />
          <path d="M381 42 l-4 8 M389 42 l4 8" stroke="#1e3a8a" strokeWidth="3" />
        </g>
        <text x="20" y="40" fontSize="13" fontWeight="700" fill="#b91c1c">A: 5 seconds</text>
        <text x="230" y="40" fontSize="13" fontWeight="700" fill="#1d4ed8">B: 10 seconds</text>
        <text x="14" y="220" fontSize="12" fill="#0f172a">Same work done (same weight, same height)</text>
        <text x="14" y="236" fontSize="12" fill="#0f172a">A is faster, so A has more power: P = W ÷ t</text>
      </svg>
    </AnimationFrame>
  );
}
