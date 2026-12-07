import { AnimationFrame } from "./AnimationFrame";

/** Sound needs a medium: as air is pumped out of a bell jar, the ringing bell grows silent. */
export function SoundVacuum() {
  return (
    <AnimationFrame
      title="Sound can't travel through a vacuum"
      caption="An electric bell rings inside a glass jar. As a pump takes the air out, the sound gets fainter and fainter, even though the hammer is still striking the bell. Sound needs a medium (solid, liquid or gas) to travel; in a vacuum there are no particles to pass the vibration on. That is why space is silent."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated bell jar: air pumped out and the sound fades" className="h-auto w-full">
        <style>{`
          .st-anim .sv-air { animation: sv-air 8s infinite; }
          .st-anim .sv-wave { animation: sv-wave 8s infinite; }
          .st-anim .sv-ham { transform-box: fill-box; transform-origin: 0% 50%; animation: sv-ham .2s ease-in-out infinite alternate; }
          .st-anim .sv-out { stroke-dasharray: 6 6; animation: st-flow .5s linear infinite; }
          .st-anim .sv-t1 { animation: sv-t1 8s infinite; }
          .st-anim .sv-t2 { animation: sv-t2 8s infinite; }
          @keyframes sv-air { 0%, 10% { opacity: 1; } 70%, 92% { opacity: 0; } 100% { opacity: 1; } }
          @keyframes sv-wave { 0%, 10% { opacity: 1; } 70%, 92% { opacity: .05; } 100% { opacity: 1; } }
          @keyframes sv-ham { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
          @keyframes sv-t1 { 0%, 40% { opacity: 1; } 46%, 94% { opacity: 0; } 100% { opacity: 1; } }
          @keyframes sv-t2 { 0%, 46% { opacity: 0; } 52%, 92% { opacity: 1; } 98%, 100% { opacity: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f8fafc" />
        <rect x="40" y="190" width="220" height="12" fill="#475569" />
        <path d="M70 190 V80 a80 60 0 0 1 160 0 V190" fill="#e0f2fe" fillOpacity=".5" stroke="#0369a1" strokeWidth="3" />
        <g className="sv-air" opacity="0">
          {[[90, 90], [120, 70], [200, 80], [210, 140], [100, 160], [180, 170], [90, 120], [215, 110], [140, 60]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" fill="#0284c7" />
          ))}
        </g>
        <line x1="150" y1="60" x2="150" y2="96" stroke="#334155" strokeWidth="2" />
        <path d="M128 130 a22 26 0 0 1 44 0 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
        <rect className="sv-ham" x="170" y="126" width="22" height="5" fill="#475569" />
        <rect x="140" y="130" width="20" height="56" fill="#94a3b8" />
        <g className="sv-wave" opacity=".05">
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${250 + i * 18} 100 q14 30 0 60`} stroke="#7c3aed" strokeWidth="3" fill="none" />
          ))}
          <text x="300" y="136" fontSize="22">🔔</text>
        </g>
        <path className="sv-out" d="M260 196 H360 V150" stroke="#64748b" strokeWidth="5" fill="none" />
        <rect x="340" y="110" width="44" height="40" rx="6" fill="#cbd5e1" stroke="#475569" />
        <text x="346" y="134" fontSize="11" fill="#0f172a">Pump</text>
        <g className="sv-t1" opacity="0">
          <text x="270" y="40" fontSize="13" fill="#0f172a">Air in the jar:</text>
          <text x="270" y="56" fontSize="13" fill="#0f172a">we hear the bell</text>
        </g>
        <g className="sv-t2">
          <text x="270" y="40" fontSize="13" fontWeight="600" fill="#b91c1c">Air pumped out:</text>
          <text x="270" y="56" fontSize="13" fontWeight="600" fill="#b91c1c">almost no sound</text>
        </g>
        <text x="20" y="228" fontSize="12" fill="#334155">Sound needs particles of a medium to travel</text>
      </svg>
    </AnimationFrame>
  );
}
