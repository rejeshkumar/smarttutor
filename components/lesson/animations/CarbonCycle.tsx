import { AnimationFrame } from "./AnimationFrame";

/** Carbon cycle: plants take in CO2, animals and burning return it to the air. */
export function CarbonCycle() {
  return (
    <AnimationFrame
      title="The carbon cycle"
      caption="Plants take carbon dioxide from the air to make food by photosynthesis. Animals eat plants, and all living things breathe CO₂ back out. Dead matter decays, and burning fuels (made from ancient life) releases CO₂ too. Burning too much fuel adds extra CO₂ and warms the Earth."
    >
      <svg viewBox="0 0 420 250" role="img" aria-label="Animated carbon cycle" className="h-auto w-full">
        <style>{`
          .st-anim .cc-down { animation: cc-down 3s linear infinite; }
          .st-anim .cc-up { animation: cc-up 3s linear infinite; }
          @keyframes cc-down { from { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } to { transform: translateY(80px); opacity: 0; } }
          @keyframes cc-up { from { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } to { transform: translateY(-80px); opacity: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="250" fill="#f0f9ff" />
        <rect x="0" y="200" width="420" height="50" fill="#86efac" />
        <rect x="120" y="20" width="180" height="34" rx="17" fill="#e2e8f0" stroke="#94a3b8" />
        <text x="148" y="42" fontSize="13" fill="#334155">CO₂ in the air</text>
        <rect x="56" y="140" width="10" height="60" fill="#78350f" />
        <circle cx="61" cy="128" r="30" fill="#16a34a" />
        <ellipse cx="200" cy="180" rx="26" ry="16" fill="#d6d3d1" />
        <circle cx="224" cy="168" r="10" fill="#d6d3d1" />
        <rect x="186" y="190" width="5" height="12" fill="#a8a29e" /><rect x="208" y="190" width="5" height="12" fill="#a8a29e" />
        <rect x="320" y="150" width="50" height="50" fill="#64748b" />
        <rect x="350" y="110" width="12" height="40" fill="#475569" />
        {[0, 1, 2].map((i) => (
          <text key={`p${i}`} className="cc-down" x={50 + i * 14} y="70" fontSize="11" fill="#15803d" style={{ animationDelay: `${i}s` }}>CO₂</text>
        ))}
        {[0, 1, 2].map((i) => (
          <text key={`a${i}`} className="cc-up" x={194 + i * 10} y="150" fontSize="11" fill="#475569" style={{ animationDelay: `${i}s` }}>CO₂</text>
        ))}
        {[0, 1, 2].map((i) => (
          <text key={`f${i}`} className="cc-up" x={344 + i * 8} y="104" fontSize="11" fill="#b91c1c" style={{ animationDelay: `${i}s` }}>CO₂</text>
        ))}
        <text x="10" y="236" fontSize="12" fill="#14532d">Plants take in CO₂</text>
        <text x="150" y="236" fontSize="12" fill="#14532d">Animals breathe out CO₂</text>
        <text x="306" y="236" fontSize="12" fill="#14532d">Burning fuel</text>
      </svg>
    </AnimationFrame>
  );
}
