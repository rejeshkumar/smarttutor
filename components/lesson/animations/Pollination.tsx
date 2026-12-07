import { AnimationFrame } from "./AnimationFrame";

/** Pollination: a bee carries pollen from the anther of one flower to the stigma of another. */
export function Pollination() {
  return (
    <AnimationFrame
      title="Pollination"
      caption="A bee visits a flower for nectar and pollen from the anthers sticks to its body. When it visits another flower, some pollen rubs off onto the stigma. This transfer of pollen is pollination, which comes before fertilisation."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of a bee carrying pollen between flowers" className="h-auto w-full">
        <style>{`
          .st-anim .pl-bee { animation: pl-fly 6s ease-in-out infinite; }
          .st-anim .pl-pollen { animation: pl-pollen 6s ease-in-out infinite; }
          @keyframes pl-fly { 0% { transform: translate(0, 0); } 15% { transform: translate(0, 0); } 50% { transform: translate(130px, -60px); } 85%, 100% { transform: translate(250px, 0); } }
          @keyframes pl-pollen { 0%, 12% { opacity: 0; } 18%, 85% { opacity: 1; } 95%, 100% { opacity: 0; } }
        `}</style>
        {[90, 340].map((x) => (
          <g key={x}>
            <path d={`M${x} 236 L${x} 150`} stroke="#15803d" strokeWidth="5" />
            <path d={`M${x} 200 q-30 -10 -40 -30 q30 0 40 30`} fill="#22c55e" />
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={x} cy={128} rx="14" ry="26" fill="#f9a8d4" transform={`rotate(${a} ${x} 150)`} />
            ))}
            <circle cx={x} cy="150" r="14" fill="#fde047" />
            <path d={`M${x} 150 L${x} 128`} stroke="#65a30d" strokeWidth="3" />
            <circle cx={x} cy="126" r="5" fill="#65a30d" />
            <path d={`M${x - 8} 150 L${x - 14} 134 M${x + 8} 150 L${x + 14} 134`} stroke="#ca8a04" strokeWidth="2" />
            <circle cx={x - 14} cy="132" r="4" fill="#eab308" />
            <circle cx={x + 14} cy="132" r="4" fill="#eab308" />
          </g>
        ))}
        <g className="pl-bee">
          <ellipse cx="90" cy="106" rx="14" ry="9" fill="#facc15" stroke="#1c1917" strokeWidth="1.5" />
          <path d="M86 98 L86 114 M94 98 L94 114" stroke="#1c1917" strokeWidth="3" />
          <ellipse cx="86" cy="94" rx="8" ry="5" fill="#e0f2fe" opacity=".9" />
          <ellipse cx="96" cy="94" rx="8" ry="5" fill="#e0f2fe" opacity=".9" />
          <g className="pl-pollen" fill="#eab308">
            <circle cx="82" cy="116" r="2.5" /><circle cx="92" cy="117" r="2.5" /><circle cx="100" cy="112" r="2.5" />
          </g>
        </g>
        <text x="20" y="40" fontSize="12" fill="#0f172a">Pollen from the anther</text>
        <text x="20" y="54" fontSize="12" fill="#0f172a">sticks to the bee</text>
        <text x="270" y="40" fontSize="12" fill="#0f172a">…and rubs off on</text>
        <text x="270" y="54" fontSize="12" fill="#0f172a">another flower&apos;s stigma</text>
      </svg>
    </AnimationFrame>
  );
}
