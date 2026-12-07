import { AnimationFrame } from "./AnimationFrame";

/** Water cycle: evaporation from the sea, condensation into clouds, rain, and water flowing back. */
export function WaterCycle() {
  return (
    <AnimationFrame
      title="The water cycle"
      caption="The Sun heats the sea and water evaporates as vapour. The vapour rises, cools and condenses into clouds. Water falls as rain or snow, and flows back to the sea in rivers and underground. Then it all happens again."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated water cycle" className="h-auto w-full">
        <style>{`
          .st-anim .wc-vapour { animation: wc-up 3s ease-out infinite; }
          .st-anim .wc-rain { animation: wc-rain 1.2s linear infinite; }
          .st-anim .wc-river { stroke-dasharray: 8 10; animation: st-flow 1.5s linear infinite; }
          .st-anim .wc-sun { transform-origin: 50px 40px; animation: wc-sun 8s linear infinite; }
          @keyframes wc-up { 0% { transform: translateY(0); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(-90px); opacity: 0; } }
          @keyframes wc-rain { from { transform: translateY(0); opacity: 1; } to { transform: translateY(70px); opacity: 0; } }
          @keyframes wc-sun { to { transform: rotate(360deg); } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f0f9ff" />
        <g className="wc-sun">
          <circle cx="50" cy="40" r="20" fill="#facc15" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="50" y1="10" x2="50" y2="2" stroke="#facc15" strokeWidth="3" transform={`rotate(${a} 50 40)`} />
          ))}
        </g>
        <path d="M0 200 L200 200 L200 250 L0 250 Z" fill="#38bdf8" />
        <path d="M200 250 L200 200 Q260 120 320 110 Q380 100 420 120 L420 250 Z" fill="#86efac" />
        <path d="M300 60 a20 20 0 0 1 36 -8 a18 18 0 0 1 30 10 a14 14 0 0 1 -4 28 h-60 a16 16 0 0 1 -2 -30 z" fill="#e2e8f0" stroke="#94a3b8" />
        <path d="M120 70 a16 16 0 0 1 30 -6 a14 14 0 0 1 24 8 a12 12 0 0 1 -4 22 h-48 a12 12 0 0 1 -2 -24 z" fill="#f1f5f9" stroke="#cbd5e1" />
        {[60, 100, 140].map((x, i) => (
          <path key={x} className="wc-vapour" d={`M${x} 192 q-6 -10 0 -20 q6 -10 0 -20`} fill="none" stroke="#94a3b8" strokeWidth="2.5" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
        {[315, 330, 345, 360].map((x, i) => (
          <line key={x} className="wc-rain" x1={x} y1="92" x2={x - 3} y2="102" stroke="#2563eb" strokeWidth="2" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
        <path className="wc-river" d="M330 150 Q280 180 210 205" fill="none" stroke="#0284c7" strokeWidth="4" />
        <text x="66" y="150" fontSize="12" fill="#0f172a">Evaporation</text>
        <text x="120" y="56" fontSize="12" fill="#0f172a">Condensation</text>
        <text x="370" y="140" fontSize="12" fill="#1d4ed8">Rain</text>
        <text x="240" y="236" fontSize="12" fill="#14532d">Water flows back to the sea</text>
      </svg>
    </AnimationFrame>
  );
}
