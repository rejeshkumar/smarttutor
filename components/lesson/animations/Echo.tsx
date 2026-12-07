import { AnimationFrame } from "./AnimationFrame";

/** Echo and SONAR: a ship sends a sound pulse down; it reflects off the sea bed and returns. */
export function Echo() {
  return (
    <AnimationFrame
      title="Echo and SONAR"
      caption="A ship sends a pulse of ultrasound down into the water. It reflects off the sea bed and comes back as an echo. Timing the round trip and knowing the speed of sound in water gives the depth: depth = speed × time ÷ 2. Bats and dolphins use echoes the same way."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated sonar pulse reflecting off the sea bed" className="h-auto w-full">
        <style>{`
          .st-anim .ec-down { animation: ec-down 3s linear infinite; }
          .st-anim .ec-up { animation: ec-up 3s linear infinite; }
          @keyframes ec-down { 0% { transform: translateY(0); opacity: 1; } 48% { transform: translateY(140px); opacity: 1; } 50%, 100% { opacity: 0; } }
          @keyframes ec-up { 0%, 50% { transform: translateY(140px); opacity: 0; } 52% { opacity: 1; } 98% { transform: translateY(0); opacity: 1; } 100% { opacity: 0; } }
        `}</style>
        <rect x="0" y="60" width="420" height="190" fill="#bae6fd" />
        <path d="M0 220 Q60 205 120 222 T240 218 T420 222 L420 250 L0 250 Z" fill="#a16207" />
        <path d="M150 60 L270 60 L255 80 L165 80 Z" fill="#475569" />
        <rect x="195" y="38" width="30" height="22" fill="#64748b" />
        <path className="ec-down" d="M190 86 Q210 96 230 86" fill="none" stroke="#7c3aed" strokeWidth="4" />
        <path className="ec-up" d="M190 86 Q210 76 230 86" fill="none" stroke="#db2777" strokeWidth="4" />
        <text x="260" y="130" fontSize="12" fill="#6d28d9">Pulse goes down</text>
        <text x="260" y="150" fontSize="12" fill="#be185d">Echo comes back</text>
        <text x="20" y="112" fontSize="12" fill="#0f172a">depth = speed × time ÷ 2</text>
        <text x="20" y="242" fontSize="12" fill="#fef3c7">Sea bed</text>
      </svg>
    </AnimationFrame>
  );
}
