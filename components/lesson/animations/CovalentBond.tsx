import { AnimationFrame } from "./AnimationFrame";

/** Covalent bond: two hydrogen atoms move together and share their electrons as a pair. */
export function CovalentBond() {
  return (
    <AnimationFrame
      title="Covalent bonding"
      caption="Each hydrogen atom has one electron. When two hydrogen atoms come close, their shells overlap and they share their two electrons as a pair. The shared pair holds the atoms together as an H₂ molecule; no electron is given away."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of two hydrogen atoms sharing electrons" className="h-auto w-full">
        <style>{`
          .st-anim .cb-left { animation: cb-left 6s ease-in-out infinite; }
          .st-anim .cb-right { animation: cb-right 6s ease-in-out infinite; }
          .st-anim .cb-pair { animation: cb-pair 6s ease-in-out infinite; }
          .st-anim .cb-solo { animation: cb-solo 6s ease-in-out infinite; }
          @keyframes cb-left { 0%, 15% { transform: translateX(0); } 55%, 100% { transform: translateX(55px); } }
          @keyframes cb-right { 0%, 15% { transform: translateX(0); } 55%, 100% { transform: translateX(-55px); } }
          @keyframes cb-pair { 0%, 55% { opacity: 0; } 65%, 100% { opacity: 1; } }
          @keyframes cb-solo { 0%, 55% { opacity: 1; } 65%, 100% { opacity: 0; } }
          @media (prefers-reduced-motion: reduce) { .st-anim .cb-left { transform: translateX(55px); } .st-anim .cb-right { transform: translateX(-55px); } .st-anim .cb-solo { opacity: 0; } }
        `}</style>
        <g className="cb-left">
          <circle cx="120" cy="120" r="55" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" opacity=".85" />
          <circle cx="120" cy="120" r="12" fill="#2563eb" />
          <text x="115" y="124" fontSize="11" fill="#fff">H</text>
          <circle className="cb-solo" cx="175" cy="120" r="6" fill="#f59e0b" />
        </g>
        <g className="cb-right">
          <circle cx="300" cy="120" r="55" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" opacity=".85" />
          <circle cx="300" cy="120" r="12" fill="#2563eb" />
          <text x="295" y="124" fontSize="11" fill="#fff">H</text>
          <circle className="cb-solo" cx="245" cy="120" r="6" fill="#f59e0b" />
        </g>
        <g className="cb-pair">
          <circle cx="210" cy="110" r="6" fill="#f59e0b" />
          <circle cx="210" cy="130" r="6" fill="#f59e0b" />
        </g>
        <text x="40" y="214" fontSize="12" fill="#0f172a">Two H atoms, one electron each</text>
        <text x="230" y="40" fontSize="12" fill="#b45309">Shared pair = covalent bond</text>
      </svg>
    </AnimationFrame>
  );
}
