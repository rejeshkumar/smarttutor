import { AnimationFrame } from "./AnimationFrame";

const SHELLS = [
  { r: 40, n: 2, s: 4 },
  { r: 70, n: 8, s: 7 },
  { r: 100, n: 1, s: 10 },
];

/** Bohr model (sodium, 2,8,1): electrons move in fixed shells around a small nucleus. */
export function BohrModel() {
  return (
    <AnimationFrame
      title="Bohr's model of the atom"
      caption="Electrons move around the nucleus only in fixed paths called shells (K, L, M…). Each shell holds a set number: 2 in the first, 8 in the second. This sodium atom has 11 electrons arranged 2, 8, 1. The outermost electron is its valence electron."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated Bohr model of a sodium atom" className="h-auto w-full">
        <style>{`
          .st-anim .bm-shell { transform-origin: 160px 125px; animation: bm-spin linear infinite; }
          @keyframes bm-spin { to { transform: rotate(360deg); } }
        `}</style>
        {SHELLS.map((sh) => (
          <circle key={sh.r} cx="160" cy="125" r={sh.r} fill="none" stroke="#cbd5e1" strokeWidth="2" />
        ))}
        <circle cx="160" cy="125" r="16" fill="#dc2626" />
        <text x="149" y="129" fontSize="10" fill="#fff">11p</text>
        {SHELLS.map((sh) => (
          <g key={sh.r} className="bm-shell" style={{ animationDuration: `${sh.s}s` }}>
            {Array.from({ length: sh.n }, (_, i) => {
              const a = (2 * Math.PI * i) / sh.n;
              return (
                <circle
                  key={i}
                  cx={Math.round((160 + sh.r * Math.cos(a)) * 10) / 10}
                  cy={Math.round((125 + sh.r * Math.sin(a)) * 10) / 10}
                  r="6"
                  fill={sh.n === 1 ? "#f59e0b" : "#2563eb"}
                />
              );
            })}
          </g>
        ))}
        <text x="280" y="70" fontSize="12" fill="#0f172a">Sodium: 2, 8, 1</text>
        <text x="280" y="100" fontSize="12" fill="#dc2626">Nucleus: protons</text>
        <text x="280" y="114" fontSize="12" fill="#dc2626">and neutrons</text>
        <text x="280" y="144" fontSize="12" fill="#1d4ed8">Electrons in</text>
        <text x="280" y="158" fontSize="12" fill="#1d4ed8">fixed shells</text>
        <text x="280" y="188" fontSize="12" fill="#b45309">1 valence electron</text>
      </svg>
    </AnimationFrame>
  );
}
