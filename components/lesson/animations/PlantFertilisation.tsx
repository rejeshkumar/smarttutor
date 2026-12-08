import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Fertilisation in a flower: a pollen tube grows to the ovule; the ovule becomes a seed and the ovary a fruit. */
export function PlantFertilisation() {
  return (
    <AnimationFrame
      title="Fertilisation in a flower"
      caption="After pollination, the pollen grain on the stigma grows a tube down through the style to an ovule. The male gamete travels down the tube and fuses with the female gamete (egg) in the ovule: this is fertilisation, and it forms a zygote. The ovule then grows into a seed, and the ovary grows into a fruit."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated pollen tube growing to the ovule, then seed and fruit forming" className="h-auto w-full">
        <style>{`
          .st-anim .pf2-tube { animation: pf2-tube 9s linear infinite; }
          .st-anim .pf2-g { animation: pf2-g 9s linear infinite; }
          .st-anim .pf2-flower { animation: pf2-flower 9s infinite; }
          .st-anim .pf2-fruit { animation: pf2-fruit 9s infinite; }
          @keyframes pf2-tube { 0%, 8% { stroke-dashoffset: 1; } 40%, 100% { stroke-dashoffset: 0; } }
          @keyframes pf2-g { 0%, 30% { transform: translate(0, 0); opacity: 0; } 32% { opacity: 1; } 48% { transform: translate(0, 112px); opacity: 1; } 52%, 100% { transform: translate(0, 112px); opacity: 0; } }
          @keyframes pf2-flower { 0%, 58% { opacity: 1; } 64%, 100% { opacity: 0; } }
          ${stage("pf2-fruit", 62)}
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#fdf2f8" />
        <g className="pf2-flower" opacity="0">
          <path d="M100 40 L100 160" stroke="#16a34a" strokeWidth="10" fill="none" strokeLinecap="round" />
          <ellipse cx="100" cy="38" rx="16" ry="8" fill="#22c55e" />
          <path d="M60 170 C50 130 150 130 140 170 C140 200 60 200 60 170 Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
          <ellipse cx="100" cy="174" rx="12" ry="9" fill="#fef9c3" stroke="#a16207" strokeWidth="2" />
          <circle cx="100" cy="174" r="3" fill="#db2777" />
          <circle cx="100" cy="28" r="5" fill="#facc15" stroke="#a16207" />
          <path className="pf2-tube" pathLength="1" strokeDasharray="1 1" d="M100 32 L100 165" stroke="#f59e0b" strokeWidth="3" fill="none" />
          <circle className="pf2-g" cx="100" cy="52" r="3.5" fill="#2563eb" />
          <text x="124" y="32" fontSize="11" fill="#831843">Pollen grain on stigma</text>
          <text x="124" y="96" fontSize="11" fill="#831843">Pollen tube grows down the style</text>
          <text x="148" y="160" fontSize="11" fill="#831843">Ovary</text>
          <text x="148" y="190" fontSize="11" fill="#831843">Ovule (egg inside)</text>
        </g>
        <g className="pf2-fruit">
          <circle cx="100" cy="150" r="54" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
          <path d="M100 96 q4 -14 14 -18" stroke="#15803d" strokeWidth="4" fill="none" />
          <ellipse cx="100" cy="152" rx="14" ry="10" fill="#78350f" />
          <text x="174" y="132" fontSize="13" fontWeight="600" fill="#9a3412">Ovary → fruit</text>
          <text x="174" y="156" fontSize="13" fontWeight="600" fill="#78350f">Ovule → seed</text>
        </g>
        <text x="20" y="236" fontSize="12" fill="#0f172a">Male gamete + egg → zygote (fertilisation)</text>
      </svg>
    </AnimationFrame>
  );
}
