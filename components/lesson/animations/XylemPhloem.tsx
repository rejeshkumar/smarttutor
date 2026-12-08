import { AnimationFrame } from "./AnimationFrame";

/** Xylem and phloem: water climbs from the roots in xylem; food made in leaves travels in phloem. */
export function XylemPhloem() {
  return (
    <AnimationFrame
      title="Xylem and phloem"
      caption="Xylem is a set of tubes that carries water and minerals up from the roots to the leaves. Phloem carries food made in the leaves to every part of the plant, up and down. Together they are the plant's transport system."
    >
      <svg viewBox="0 0 420 260" role="img" aria-label="Animated plant stem with water rising in xylem and food moving in phloem" className="h-auto w-full">
        <style>{`
          .st-anim .xp-up { animation: xp-up 3s linear infinite; }
          .st-anim .xp-down { animation: xp-down 3s linear infinite; }
          @keyframes xp-up { from { transform: translateY(0); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } to { transform: translateY(-150px); opacity: 0; } }
          @keyframes xp-down { from { transform: translateY(0); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } to { transform: translateY(150px); opacity: 0; } }
        `}</style>
        <rect x="0" y="0" width="420" height="260" fill="#f0fdf4" />
        <rect x="0" y="208" width="420" height="52" fill="#d6c5a8" />
        <ellipse cx="150" cy="40" rx="60" ry="22" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
        <text x="108" y="44" fontSize="12" fill="#14532d">Leaf makes food</text>
        <rect x="132" y="58" width="36" height="152" rx="6" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
        <rect x="137" y="60" width="11" height="148" fill="#dbeafe" stroke="#2563eb" />
        <rect x="152" y="60" width="11" height="148" fill="#ffedd5" stroke="#ea580c" />
        <path d="M150 210 L120 245 M150 210 L150 252 M150 210 L182 245" stroke="#a16207" strokeWidth="4" fill="none" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={`w${i}`} className="xp-up" cx="142.5" cy="205" r="4" fill="#2563eb" style={{ animationDelay: `${i * 0.75}s` }} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={`f${i}`} className="xp-down" x="154" y="58" width="7" height="7" rx="1" fill="#ea580c" style={{ animationDelay: `${i * 0.75}s` }} />
        ))}
        <line x1="190" y1="110" x2="146" y2="110" stroke="#2563eb" />
        <text x="194" y="106" fontSize="13" fontWeight="600" fill="#1d4ed8">Xylem</text>
        <text x="194" y="122" fontSize="12" fill="#1e3a8a">water and minerals go up ↑</text>
        <line x1="190" y1="160" x2="160" y2="160" stroke="#ea580c" />
        <text x="194" y="156" fontSize="13" fontWeight="600" fill="#c2410c">Phloem</text>
        <text x="194" y="172" fontSize="12" fill="#7c2d12">food goes to all parts ↕</text>
        <text x="194" y="236" fontSize="12" fill="#422006">Roots take in water</text>
      </svg>
    </AnimationFrame>
  );
}
