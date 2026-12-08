import { AnimationFrame } from "./AnimationFrame";

/** Magnification: a light microscope's lenses enlarge a tiny cell; total = eyepiece × objective. */
export function Microscope() {
  return (
    <AnimationFrame
      title="Magnification under a microscope"
      caption="A light microscope uses two lenses. The objective lens (for example ×40) and the eyepiece (for example ×10) together magnify 10 × 40 = 400 times. Magnification makes things look bigger; resolution is how clearly two close points can be seen apart. Electron microscopes resolve much finer detail."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated zoom from a tiny cell to a magnified view" className="h-auto w-full">
        <style>{`
          .st-anim .mi-zoom { transform-box: view-box; transform-origin: 300px 120px; animation: mi-zoom 6s ease-in-out infinite; }
          .st-anim .mi-x { animation: mi-x 6s ease-in-out infinite; }
          .st-anim .mi-ray { stroke-dasharray: 6 6; animation: st-flow 1s linear infinite; }
          @keyframes mi-zoom { 0%, 10% { transform: scale(.12); } 60%, 90% { transform: scale(1); } 100% { transform: scale(.12); } }
          @keyframes mi-x { 0%, 15% { opacity: 0; } 55%, 90% { opacity: 1; } 100% { opacity: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f8fafc" />
        <rect x="70" y="20" width="22" height="46" rx="4" fill="#475569" />
        <rect x="66" y="66" width="30" height="60" rx="4" fill="#64748b" />
        <rect x="72" y="126" width="18" height="24" fill="#334155" />
        <rect x="30" y="156" width="104" height="8" fill="#94a3b8" />
        <rect x="64" y="152" width="34" height="5" fill="#bae6fd" stroke="#0284c7" />
        <circle cx="81" cy="154" r="1.6" fill="#16a34a" />
        <path d="M40 210 C40 180 70 176 81 164" stroke="#64748b" strokeWidth="8" fill="none" />
        <rect x="24" y="206" width="110" height="14" rx="4" fill="#475569" />
        <path className="mi-ray" d="M81 200 L81 20" stroke="#facc15" strokeWidth="2" />
        <text x="100" y="40" fontSize="11" fill="#334155">Eyepiece ×10</text>
        <text x="100" y="136" fontSize="11" fill="#334155">Objective ×40</text>
        <text x="100" y="152" fontSize="11" fill="#334155">Slide</text>
        <circle cx="300" cy="120" r="96" fill="#fff" stroke="#0f172a" strokeWidth="4" />
        <clipPath id="mi-clip"><circle cx="300" cy="120" r="94" /></clipPath>
        <g clipPath="url(#mi-clip)">
          <g className="mi-zoom">
            {[[-46, -36], [36, -30], [-30, 44], [44, 40]].map(([dx, dy], i) => (
              <g key={i}>
                <rect x={300 + dx - 40} y={120 + dy - 32} width="80" height="64" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="3" />
                <circle cx={300 + dx} cy={120 + dy} r="10" fill="#7c3aed" opacity=".75" />
                {[[-24, -16], [20, 14], [-18, 18]].map(([cx, cy], j) => (
                  <ellipse key={j} cx={300 + dx + cx} cy={120 + dy + cy} rx="6" ry="4" fill="#22c55e" />
                ))}
              </g>
            ))}
          </g>
        </g>
        <text className="mi-x" x="242" y="242" fontSize="14" fontWeight="700" fill="#0f172a">10 × 40 = ×400</text>
      </svg>
    </AnimationFrame>
  );
}
