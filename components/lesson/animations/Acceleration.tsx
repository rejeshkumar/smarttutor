import { AnimationFrame } from "./AnimationFrame";

const SNAPSHOTS = [0, 1, 2, 3, 4].map((t) => ({ t, x: 30 + 13 * t * t + 10 * t, v: 12 + 14 * t }));

/** Uniform acceleration: a car speeds up, covering more distance in each equal second. */
export function Acceleration() {
  return (
    <AnimationFrame
      title="Speeding up (acceleration)"
      caption="The car's position is marked every second. Because it is accelerating, its velocity grows by the same amount each second, so it covers more distance in each second than in the one before. Equal gaps would mean constant speed."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of a car accelerating" className="h-auto w-full">
        <style>{`
          .st-anim .ac-car { animation: ac-drive 5s cubic-bezier(.5,0,1,1) infinite; }
          @keyframes ac-drive { 0% { transform: translateX(0); } 80%, 100% { transform: translateX(248px); } }
          @media (prefers-reduced-motion: reduce) { .st-anim .ac-car { transform: translateX(248px); } }
        `}</style>
        <rect x="0" y="150" width="420" height="40" fill="#cbd5e1" />
        <path d="M0 170 L420 170" stroke="#f8fafc" strokeWidth="3" strokeDasharray="16 14" />
        {SNAPSHOTS.map((s) => (
          <g key={s.t} opacity=".9">
            <line x1={s.x + 40} y1="196" x2={s.x + 40} y2="208" stroke="#334155" strokeWidth="2" />
            <text x={s.x + 34} y="224" fontSize="11" fill="#334155">{s.t}s</text>
            <line x1={s.x + 40} y1="118" x2={s.x + 40 + s.v} y2="118" stroke="#16a34a" strokeWidth="4" />
            <path d={`M${s.x + 40 + s.v} 112 l8 6 l-8 6 z`} fill="#16a34a" />
          </g>
        ))}
        <g className="ac-car">
          <rect x="30" y="128" width="64" height="22" rx="6" fill="#dc2626" />
          <path d="M44 128 L54 112 L76 112 L86 128 Z" fill="#fca5a5" />
          <circle cx="46" cy="152" r="8" fill="#1e293b" />
          <circle cx="80" cy="152" r="8" fill="#1e293b" />
        </g>
        <text x="20" y="40" fontSize="12" fill="#16a34a">Green arrows: velocity grows each second</text>
        <text x="20" y="244" fontSize="12" fill="#334155">Gaps between seconds get bigger</text>
      </svg>
    </AnimationFrame>
  );
}
