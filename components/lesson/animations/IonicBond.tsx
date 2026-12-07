import { AnimationFrame } from "./AnimationFrame";

/** Ionic bond: sodium gives its one outer electron to chlorine, making Na+ and Cl- ions that attract. */
export function IonicBond() {
  return (
    <AnimationFrame
      title="Ionic bonding"
      caption="Sodium has 1 electron in its outer shell and chlorine has 7. Sodium gives its electron to chlorine, so both get a full outer shell. Sodium becomes a positive ion (Na⁺) and chlorine a negative ion (Cl⁻), and the opposite charges hold them together."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of sodium giving an electron to chlorine" className="h-auto w-full">
        <style>{`
          .st-anim .ib-e { animation: ib-move 6s ease-in-out infinite; }
          .st-anim .ib-before { animation: ib-before 6s linear infinite; }
          .st-anim .ib-after { animation: ib-after 6s linear infinite; }
          @keyframes ib-move { 0%, 20% { transform: translate(0, 0); } 60%, 100% { transform: translate(156px, 0); } }
          @keyframes ib-before { 0%, 60% { opacity: 1; } 66%, 100% { opacity: 0; } }
          @keyframes ib-after { 0%, 60% { opacity: 0; } 66%, 100% { opacity: 1; } }
          @media (prefers-reduced-motion: reduce) { .st-anim .ib-e { transform: translate(156px, 0); } .st-anim .ib-before { opacity: 0; } }
        `}</style>
        <circle cx="110" cy="120" r="60" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <circle cx="110" cy="120" r="18" fill="#d97706" />
        <circle cx="300" cy="120" r="60" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
        <circle cx="300" cy="120" r="18" fill="#16a34a" />
        {Array.from({ length: 7 }, (_, i) => {
          const a = Math.PI / 2 + ((i + 1) * 2 * Math.PI) / 8;
          return <circle key={i} cx={Math.round(300 + 60 * Math.cos(a))} cy={Math.round(120 + 60 * Math.sin(a))} r="6" fill="#2563eb" />;
        })}
        <circle className="ib-e" cx="170" cy="120" r="7" fill="#f59e0b" stroke="#92400e" />
        <g className="ib-before">
          <text x="96" y="125" fontSize="13" fill="#fff">Na</text>
          <text x="290" y="125" fontSize="13" fill="#fff">Cl</text>
          <text x="40" y="210" fontSize="12" fill="#0f172a">Na: 1 outer electron</text>
          <text x="240" y="210" fontSize="12" fill="#0f172a">Cl: 7 outer electrons</text>
        </g>
        <g className="ib-after">
          <text x="92" y="125" fontSize="13" fill="#fff">Na⁺</text>
          <text x="286" y="125" fontSize="13" fill="#fff">Cl⁻</text>
          <text x="80" y="210" fontSize="12" fill="#0f172a">Opposite charges attract: ionic bond</text>
        </g>
        <text x="150" y="40" fontSize="12" fill="#b45309">Electron transferred</text>
      </svg>
    </AnimationFrame>
  );
}
