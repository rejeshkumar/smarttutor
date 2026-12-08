import { AnimationFrame } from "./AnimationFrame";
import { stage } from "./stage";

/** Binomial nomenclature: a scientific name is genus + species, written by the rules. */
export function BinomialName() {
  return (
    <AnimationFrame
      title="Two-part scientific names"
      caption="Every species gets a two-part scientific name (binomial nomenclature, from Linnaeus). The first word is the genus and starts with a capital letter; the second is the species and is all small letters. The name is printed in italics, or underlined separately when handwritten."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated building of the scientific name Panthera tigris" className="h-auto w-full">
        <style>{`
          .st-anim .bn-g { animation: bn-g 8s infinite; }
          .st-anim .bn-s { animation: bn-s 8s infinite; }
          .st-anim .bn-r { animation: bn-r 8s infinite; }
          .st-anim .bn-x { animation: bn-x 8s infinite; }
          ${stage("bn-g", 5)}
          ${stage("bn-s", 25)}
          ${stage("bn-r", 45)}
          ${stage("bn-x", 65)}
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#fffbeb" />
        <text x="20" y="34" fontSize="13" fill="#78350f">Common names change: tiger, bagh, puli …</text>
        <text x="20" y="52" fontSize="13" fill="#78350f">A scientific name is the same everywhere:</text>
        <text x="20" y="104" fontSize="34">🐅</text>
        <g className="bn-g">
          <text x="72" y="104" fontSize="30" fontStyle="italic" fontWeight="600" fill="#1d4ed8">Panthera</text>
          <text x="80" y="126" fontSize="12" fill="#1d4ed8">Genus</text>
          <text x="80" y="140" fontSize="11" fill="#1e40af">capital first letter</text>
        </g>
        <g className="bn-s">
          <text x="222" y="104" fontSize="30" fontStyle="italic" fontWeight="600" fill="#15803d">tigris</text>
          <text x="226" y="126" fontSize="12" fill="#15803d">species</text>
          <text x="226" y="140" fontSize="11" fill="#166534">all small letters</text>
        </g>
        <g className="bn-r">
          <text x="20" y="160" fontSize="12" fill="#0f172a">Printed in italics. When handwritten, underline each word:</text>
          <text x="20" y="182" fontSize="13" fill="#0f172a">Panthera</text>
          <text x="84" y="182" fontSize="13" fill="#0f172a">tigris</text>
          <line x1="20" y1="185" x2="76" y2="185" stroke="#0f172a" />
          <line x1="84" y1="185" x2="118" y2="185" stroke="#0f172a" />
        </g>
        <g className="bn-x">
          <text x="20" y="204" fontSize="12" fill="#334155">More: </text>
          <text x="58" y="204" fontSize="12" fontStyle="italic" fill="#334155">Homo sapiens</text>
          <text x="136" y="204" fontSize="12" fill="#334155">(human) ·</text>
          <text x="194" y="204" fontSize="12" fontStyle="italic" fill="#334155">Mangifera indica</text>
          <text x="294" y="204" fontSize="12" fill="#334155">(mango)</text>
        </g>
      </svg>
    </AnimationFrame>
  );
}
