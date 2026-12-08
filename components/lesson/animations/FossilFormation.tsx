import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** How a fossil forms: burial, layers of sediment, minerals replace bone, rocks wear away to expose it. */
export function FossilFormation() {
  return (
    <AnimationFrame
      title="How a fossil forms"
      caption="When an animal dies in water or mud, it is quickly buried. Layer after layer of sediment piles on top and slowly turns to rock, and minerals replace the hard parts like bones and shells. Millions of years later, rocks wear away and the fossil is found. Deeper layers are usually older."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated stages of fossil formation" className="h-auto w-full">
        <style>{`
          .st-anim .ff-water { animation: ff-water 10s infinite; }
          .st-anim .ff-l1 { animation: ff-l1 10s infinite; }
          .st-anim .ff-l2 { animation: ff-l2 10s infinite; }
          .st-anim .ff-l3 { animation: ff-l3 10s infinite; }
          .st-anim .ff-bone { animation: ff-bone 10s infinite; }
          .st-anim .ff-stone { animation: ff-stone 10s infinite; }
          .st-anim .ff-dig { animation: ff-dig 10s infinite; }
          .st-anim .ff-t1 { animation: ff-t1 10s infinite; }
          .st-anim .ff-t2 { animation: ff-t2 10s infinite; }
          .st-anim .ff-t3 { animation: ff-t3 10s infinite; }
          .st-anim .ff-t4 { animation: ff-t4 10s infinite; }
          @keyframes ff-water { 0%, 18% { opacity: 1; } 24%, 100% { opacity: 0; } }
          ${stage("ff-l1", 20)}
          ${stage("ff-l2", 30)}
          ${stage("ff-l3", 40, 70)}
          @keyframes ff-bone { 0%, 48% { opacity: 1; } 54%, 100% { opacity: 0; } }
          ${stage("ff-stone", 50)}
          ${stage("ff-dig", 72)}
          @keyframes ff-t1 { 0%, 18% { opacity: 1; } 21%, 100% { opacity: 0; } }
          ${stage("ff-t2", 20, 46)}
          ${stage("ff-t3", 50, 70)}
          ${stage("ff-t4", 72)}
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#e0f2fe" />
        <rect className="ff-water" x="0" y="40" width="420" height="120" fill="#7dd3fc" opacity="0" />
        <rect x="0" y="160" width="420" height="90" fill="#a8a29e" />
        <g className="ff-bone" opacity="0">
          <path d="M150 154 h110" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />
          {[165, 180, 195, 210, 225, 240].map((x) => (
            <path key={x} d={`M${x} 154 l-6 -14 M${x} 154 l-6 14`} stroke="#f5f5f4" strokeWidth="3" />
          ))}
          <circle cx="270" cy="152" r="10" fill="#f5f5f4" />
        </g>
        <rect className="ff-l1" x="0" y="118" width="420" height="42" fill="#d6c5a8" />
        <rect className="ff-l2" x="0" y="80" width="420" height="38" fill="#c4a484" />
        <rect className="ff-l3" x="0" y="44" width="420" height="36" fill="#b08968" opacity="0" />
        <g className="ff-stone">
          <path d="M150 154 h110" stroke="#57534e" strokeWidth="6" strokeLinecap="round" />
          {[165, 180, 195, 210, 225, 240].map((x) => (
            <path key={x} d={`M${x} 154 l-6 -14 M${x} 154 l-6 14`} stroke="#57534e" strokeWidth="3" />
          ))}
          <circle cx="270" cy="152" r="10" fill="#57534e" />
        </g>
        <g className="ff-dig">
          <text x="300" y="76" fontSize="26">⛏️</text>
          <text x="330" y="76" fontSize="26">🧑‍🔬</text>
        </g>
        <text x="300" y="134" fontSize="11" fill="#44403c">newer layers on top</text>
        <text x="300" y="214" fontSize="11" fill="#292524">older layers below</text>
        <text className="ff-t1" x="12" y="24" opacity="0" fontSize="13" fill="#0c4a6e">1. An animal dies and sinks into mud</text>
        <text className="ff-t2" x="12" y="24" fontSize="13" fill="#0c4a6e" opacity="0">2. Layers of sediment bury it</text>
        <text className="ff-t3" x="12" y="24" fontSize="13" fill="#0c4a6e" opacity="0">3. Minerals slowly replace the bones: rock</text>
        <text className="ff-t4" x="12" y="24" fontSize="13" fill="#0c4a6e">4. Rocks wear away and the fossil is found</text>
      </svg>
    </AnimationFrame>
  );
}
