import { AnimationFrame } from "./AnimationFrame";

const ATOMS = [
  { name: "Protium", sym: "¹H", n: 0 },
  { name: "Deuterium", sym: "²H", n: 1 },
  { name: "Tritium", sym: "³H", n: 2 },
];

/** Isotopes of hydrogen: same number of protons (atomic number), different neutrons (mass number). */
export function Isotopes() {
  return (
    <AnimationFrame
      title="Isotopes of hydrogen"
      caption="Isotopes are atoms of the same element with the same number of protons (same atomic number) but different numbers of neutrons, so their mass numbers differ. All three hydrogen atoms have 1 proton and 1 electron, so they behave the same in chemical reactions. Mass number = protons + neutrons."
    >
      <svg viewBox="0 0 420 240" role="img" aria-label="Animated isotopes of hydrogen with 0, 1 and 2 neutrons" className="h-auto w-full">
        <style>{`
          .st-anim .is-orbit { transform-box: view-box; animation: is-spin 3s linear infinite; }
          @keyframes is-spin { to { transform: rotate(360deg); } }
        `}</style>
        <rect x="0" y="0" width="420" height="240" fill="#f0fdfa" />
        {ATOMS.map((a, i) => {
          const cx = 72 + i * 138;
          const cy = 104;
          return (
            <g key={a.name}>
              <circle cx={cx} cy={cy} r="50" fill="none" stroke="#94a3b8" strokeDasharray="4 4" />
              <g className="is-orbit" style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: `${3 + i * 0.4}s` }}>
                <circle cx={cx + 50} cy={cy} r="7" fill="#1d4ed8" />
              </g>
              <circle cx={a.n === 0 ? cx : cx - 8} cy={cy} r="10" fill="#dc2626" />
              <text x={a.n === 0 ? cx : cx - 8} y={cy + 4} fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle">p</text>
              {Array.from({ length: a.n }).map((_, j) => (
                <g key={j}>
                  <circle cx={cx + 8} cy={a.n === 1 ? cy : cy - 9 + j * 18} r="10" fill="#64748b" />
                  <text x={cx + 8} y={(a.n === 1 ? cy : cy - 9 + j * 18) + 4} fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle">n</text>
                </g>
              ))}
              <text x={cx} y="180" fontSize="13" fontWeight="700" textAnchor="middle" fill="#134e4a">{a.name} {a.sym}</text>
              <text x={cx} y="196" fontSize="11" textAnchor="middle" fill="#334155">1 proton, {a.n} neutron{a.n === 1 ? "" : "s"}</text>
              <text x={cx} y="210" fontSize="11" textAnchor="middle" fill="#334155">mass number {1 + a.n}</text>
            </g>
          );
        })}
        <text x="60" y="232" fontSize="12" fill="#0f172a">Same atomic number (1), different mass numbers</text>
      </svg>
    </AnimationFrame>
  );
}
