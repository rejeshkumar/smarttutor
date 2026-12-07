import { AnimationFrame } from "./AnimationFrame";

function wave(len: number, amp: number, y: number) {
  let d = `M-${len * 2} ${y}`;
  for (let x = -len * 2; x < 460; x += len) d += ` q${len / 4} -${amp * 2} ${len / 2} 0 q${len / 4} ${amp * 2} ${len / 2} 0`;
  return d;
}

/** Wavelength, frequency and amplitude: shorter waves sound higher, bigger waves sound louder. */
export function WaveProperties() {
  return (
    <AnimationFrame
      title="Pitch and loudness"
      caption="Wavelength (λ) is the distance from one crest (compression) to the next. Frequency is how many waves pass each second, in hertz (Hz). A higher frequency (shorter wavelength) sounds higher in pitch. Amplitude is how big the wave is: a bigger amplitude sounds louder. Speed = frequency × wavelength."
    >
      <svg viewBox="0 0 420 270" role="img" aria-label="Animated waves comparing low pitch, high pitch and a louder sound" className="h-auto w-full">
        <style>{`
          .st-anim .wp-1 { animation: wp-1 1.6s linear infinite; }
          .st-anim .wp-2 { animation: wp-2 .8s linear infinite; }
          .st-anim .wp-3 { animation: wp-1 1.6s linear infinite; }
          @keyframes wp-1 { to { transform: translateX(120px); } }
          @keyframes wp-2 { to { transform: translateX(60px); } }
        `}</style>
        <rect x="0" y="0" width="420" height="270" fill="#faf5ff" />
        <clipPath id="wp-clip"><rect x="110" y="0" width="300" height="270" /></clipPath>
        <g clipPath="url(#wp-clip)">
          <path className="wp-1" d={wave(120, 16, 50)} stroke="#2563eb" strokeWidth="3" fill="none" />
          <path className="wp-2" d={wave(60, 16, 140)} stroke="#dc2626" strokeWidth="3" fill="none" />
          <path className="wp-3" d={wave(120, 34, 228)} stroke="#7c3aed" strokeWidth="3" fill="none" />
        </g>
        <path d="M140 18 h120" stroke="#0f172a" markerStart="url(#wp-a)" markerEnd="url(#wp-a)" />
        <text x="190" y="14" fontSize="12" fill="#0f172a">λ</text>
        <path d="M396 228 v-32" stroke="#0f172a" markerEnd="url(#wp-a)" />
        <text x="360" y="186" fontSize="11" fill="#0f172a">amplitude</text>
        <text x="8" y="46" fontSize="13" fontWeight="700" fill="#1d4ed8">Low pitch</text>
        <text x="8" y="62" fontSize="11" fill="#1e40af">long wavelength,</text>
        <text x="8" y="76" fontSize="11" fill="#1e40af">low frequency</text>
        <text x="8" y="136" fontSize="13" fontWeight="700" fill="#b91c1c">High pitch</text>
        <text x="8" y="152" fontSize="11" fill="#991b1b">short wavelength,</text>
        <text x="8" y="166" fontSize="11" fill="#991b1b">high frequency</text>
        <text x="8" y="224" fontSize="13" fontWeight="700" fill="#6d28d9">Louder</text>
        <text x="8" y="240" fontSize="11" fill="#5b21b6">bigger amplitude</text>
        <defs>
          <marker id="wp-a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" fill="#0f172a" /></marker>
        </defs>
      </svg>
    </AnimationFrame>
  );
}
