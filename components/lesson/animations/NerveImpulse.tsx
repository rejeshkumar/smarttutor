import { AnimationFrame } from "./AnimationFrame";

/** A nerve cell (neuron) carrying a message from its dendrites along the axon to a muscle. */
export function NerveImpulse() {
  return (
    <AnimationFrame
      title="A nerve cell sends a message"
      caption="A nerve cell (neuron) picks up a message with its branched dendrites. The message travels as an electrical signal through the cell body and along the long axon, and the nerve endings pass it on to another nerve cell or to a muscle, which then contracts."
    >
      <svg viewBox="0 0 420 220" role="img" aria-label="Animated neuron passing a signal along its axon to a muscle" className="h-auto w-full">
        <style>{`
          .st-anim .ni-pulse { animation: ni-pulse 2.6s linear infinite; }
          .st-anim .ni-muscle { transform-box: fill-box; transform-origin: center; animation: ni-muscle 2.6s ease-in-out infinite; }
          @keyframes ni-pulse { from { stroke-dashoffset: 330; } to { stroke-dashoffset: 0; } }
          @keyframes ni-muscle { 0%, 80% { transform: scaleX(1); } 88% { transform: scaleX(.82); } 100% { transform: scaleX(1); } }
        `}</style>
        <rect x="0" y="0" width="420" height="220" fill="#faf5ff" />
        <path d="M70 100 L36 70 M70 100 L30 102 M70 100 L40 134 M36 70 L22 60 M40 134 L26 146" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="80" cy="100" r="22" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" />
        <circle cx="80" cy="100" r="8" fill="#7c3aed" />
        <path d="M102 100 C170 100 230 100 312 100" stroke="#7c3aed" strokeWidth="6" fill="none" />
        {[130, 170, 210, 250, 290].map((x) => (
          <rect key={x} x={x} y="94" width="22" height="12" rx="6" fill="#ede9fe" stroke="#a78bfa" />
        ))}
        <path d="M312 100 L330 86 M312 100 L332 100 M312 100 L330 114" stroke="#7c3aed" strokeWidth="4" strokeLinecap="round" />
        <rect className="ni-muscle" x="340" y="70" width="64" height="60" rx="18" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2" />
        <path d="M30 102 L70 100 L102 100 L312 100 L332 100" pathLength="330" className="ni-pulse" stroke="#facc15" strokeWidth="7" strokeLinecap="round" fill="none" strokeDasharray="24 330" strokeDashoffset="0" />
        <text x="8" y="40" fontSize="12" fill="#5b21b6">Dendrites pick up</text>
        <text x="8" y="54" fontSize="12" fill="#5b21b6">the message</text>
        <text x="56" y="150" fontSize="12" fill="#5b21b6">Cell body</text>
        <text x="170" y="84" fontSize="12" fill="#5b21b6">Axon</text>
        <text x="250" y="150" fontSize="12" fill="#5b21b6">Nerve endings</text>
        <text x="346" y="150" fontSize="12" fill="#991b1b">Muscle</text>
        <text x="342" y="164" fontSize="12" fill="#991b1b">contracts</text>
        <text x="120" y="200" fontSize="12" fill="#0f172a">⚡ The signal travels one way, very fast</text>
      </svg>
    </AnimationFrame>
  );
}
