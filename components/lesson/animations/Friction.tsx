import { AnimationFrame } from "./AnimationFrame";

/** Friction: the same push sends a block further on smooth ice than on rough ground. */
export function Friction() {
  return (
    <AnimationFrame
      title="Friction"
      caption="Two blocks get the same push. Friction acts against the motion where the surfaces touch. On the rough surface friction is large, so the block stops quickly. On the smooth surface friction is small, so the block slides much further."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of friction on rough and smooth surfaces" className="h-auto w-full">
        <style>{`
          .st-anim .fr-rough { animation: fr-rough 5s cubic-bezier(.1,.8,.3,1) infinite; }
          .st-anim .fr-smooth { animation: fr-smooth 5s cubic-bezier(.2,.6,.4,1) infinite; }
          @keyframes fr-rough { 0%, 10% { transform: translateX(0); } 50%, 100% { transform: translateX(80px); } }
          @keyframes fr-smooth { 0%, 10% { transform: translateX(0); } 85%, 100% { transform: translateX(270px); } }
        `}</style>
        <path d="M20 110 L400 110" stroke="#78350f" strokeWidth="8" strokeDasharray="3 4" />
        <rect x="20" y="114" width="380" height="16" fill="#a16207" opacity=".5" />
        <rect className="fr-rough" x="30" y="76" width="50" height="34" rx="4" fill="#64748b" />
        <path d="M20 210 L400 210" stroke="#7dd3fc" strokeWidth="6" />
        <rect x="20" y="213" width="380" height="16" fill="#e0f2fe" />
        <rect className="fr-smooth" x="30" y="176" width="50" height="34" rx="4" fill="#64748b" />
        <text x="20" y="62" fontSize="12" fill="#78350f">Rough ground: big friction, stops soon</text>
        <text x="20" y="162" fontSize="12" fill="#0369a1">Smooth ice: little friction, slides far</text>
      </svg>
    </AnimationFrame>
  );
}
