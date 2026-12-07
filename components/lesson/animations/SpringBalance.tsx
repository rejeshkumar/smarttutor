import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Measuring force with a spring balance: a heavier load stretches the spring more; read in newtons. */
export function SpringBalance() {
  return (
    <AnimationFrame
      title="Measuring force with a spring balance"
      caption="A spring stretches more when a bigger force pulls on it. A spring balance uses this to measure force in newtons (N). Hang a 1 kg mass and the pointer reads about 10 N, its weight. Hang 2 kg and the spring stretches twice as far: about 20 N."
    >
      <svg viewBox="0 0 420 260" role="img" aria-label="Animated spring balance stretching more with a heavier mass" className="h-auto w-full">
        <style>{`
          .st-anim .sb-spring { transform-box: fill-box; transform-origin: 50% 0; animation: sb-spring 6s ease-in-out infinite; }
          .st-anim .sb-hang { animation: sb-hang 6s ease-in-out infinite; }
          .st-anim .sb-m1 { animation: sb-m1 6s infinite; }
          .st-anim .sb-m2 { animation: sb-m2 6s infinite; }
          @keyframes sb-spring { 0%, 8% { transform: scaleY(1); } 18%, 45% { transform: scaleY(3.222); } 55%, 90% { transform: scaleY(5.444); } 100% { transform: scaleY(1); } }
          @keyframes sb-hang { 0%, 8% { transform: translateY(0); } 18%, 45% { transform: translateY(40px); } 55%, 90% { transform: translateY(80px); } 100% { transform: translateY(0); } }
          ${stage("sb-m1", 8, 46)}
          ${stage("sb-m2", 50, 90)}
        `}</style>
        <rect x="0" y="0" width="420" height="260" fill="#f8fafc" />
        <rect x="60" y="10" width="300" height="10" fill="#64748b" />
        <rect x="150" y="20" width="60" height="210" rx="8" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        {[0, 10, 20, 30].map((n, i) => (
          <g key={n}>
            <line x1="196" y1={40 + i * 40} x2="208" y2={40 + i * 40} stroke="#0f172a" strokeWidth="2" />
            <text x="216" y={44 + i * 40} fontSize="12" fill="#0f172a">{n} N</text>
          </g>
        ))}
        <path className="sb-spring" d="M180 22 l10 3 l-20 6 l20 6 l-10 3" vectorEffect="non-scaling-stroke" transform="matrix(1 0 0 5.444 0 -97.78)" stroke="#0f172a" strokeWidth="2" fill="none" />
        <g className="sb-hang" transform="translate(0 80)">
          <line x1="170" y1="40" x2="208" y2="40" stroke="#dc2626" strokeWidth="3" />
          <line x1="180" y1="40" x2="180" y2="120" stroke="#0f172a" strokeWidth="2" />
          <g className="sb-m1" opacity="0">
            <rect x="162" y="120" width="36" height="28" rx="4" fill="#64748b" />
            <text x="170" y="139" fontSize="12" fill="#fff">1 kg</text>
          </g>
          <g className="sb-m2">
            <rect x="158" y="120" width="44" height="36" rx="4" fill="#334155" />
            <text x="168" y="143" fontSize="12" fill="#fff">2 kg</text>
          </g>
        </g>
        <text x="260" y="110" fontSize="12" fill="#0f172a">More mass →</text>
        <text x="260" y="126" fontSize="12" fill="#0f172a">more stretch →</text>
        <text x="260" y="142" fontSize="12" fill="#0f172a">bigger reading</text>
      </svg>
    </AnimationFrame>
  );
}
