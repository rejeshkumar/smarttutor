import { AnimationFrame } from "./AnimationFrame";

/** Centrifugation: tubes spin very fast; heavier particles go to the bottom, lighter cream to the top. */
export function Centrifugation() {
  const tubes = [0, 90, 180, 270];
  return (
    <AnimationFrame
      title="Centrifugation"
      caption="Tubes of a mixture (like milk) are spun very fast. The spinning pushes the heavier particles to the bottom of each tube, while the lighter cream collects on top, so the two separate."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated diagram of centrifugation" className="h-auto w-full">
        <style>{`
          .st-anim .cf-rotor { transform-origin: 120px 125px; animation: cf-spin 6s cubic-bezier(.4,0,.2,1) infinite; }
          .st-anim .cf-cream { animation: cf-show 6s ease-out infinite; }
          .st-anim .cf-mixed { animation: cf-hide 6s ease-out infinite; }
          .st-anim .cf-sediment { animation: cf-show 6s ease-out infinite; }
          @keyframes cf-spin { 0% { transform: rotate(0); } 75%, 100% { transform: rotate(1800deg); } }
          @keyframes cf-show { 0%, 40% { opacity: 0; } 80%, 100% { opacity: 1; } }
          @keyframes cf-hide { 0%, 40% { opacity: 1; } 80%, 100% { opacity: 0; } }
        `}</style>
        {/* rotor */}
        <circle cx="120" cy="125" r="86" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
        <g className="cf-rotor">
          {tubes.map((a) => (
            <g key={a} transform={`rotate(${a} 120 125)`}>
              <rect x="112" y="48" width="16" height="56" rx="8" fill="#fefce8" stroke="#334155" strokeWidth="1.5" />
              <rect x="114" y="50" width="12" height="14" rx="6" fill="#fde68a" />
            </g>
          ))}
          <circle cx="120" cy="125" r="10" fill="#334155" />
        </g>
        <path d="M120 22 a103 103 0 0 1 96 64" fill="none" stroke="#2563eb" strokeWidth="2.5" markerEnd="url(#cf-arrow)" />
        <defs>
          <marker id="cf-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#2563eb" />
          </marker>
        </defs>
        {/* one tube, close up */}
        <rect x="300" y="50" width="40" height="170" rx="20" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        <rect className="cf-mixed" x="303" y="70" width="34" height="146" rx="16" fill="#f5f5f4" />
        <rect className="cf-cream" x="303" y="70" width="34" height="40" rx="10" fill="#fde68a" />
        <rect className="cf-sediment" x="303" y="180" width="34" height="36" rx="16" fill="#a8a29e" />
        {/* labels */}
        <text x="60" y="236" fontSize="12" fill="#1d4ed8">Spins very fast</text>
        <text x="236" y="40" fontSize="12" fill="#0f172a">Close-up of one tube</text>
        <text x="350" y="94" fontSize="12" fill="#a16207">Cream</text>
        <text x="350" y="108" fontSize="12" fill="#a16207">(lighter)</text>
        <text x="350" y="196" fontSize="12" fill="#57534e">Heavier</text>
        <text x="350" y="210" fontSize="12" fill="#57534e">particles</text>
      </svg>
    </AnimationFrame>
  );
}
