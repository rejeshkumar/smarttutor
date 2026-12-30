import type { ReactNode } from "react";
import { FIGURES, type FigureId } from "@/lib/papers/rich-text";

const INK = "#0f172a";
const LABEL = { fill: INK, stroke: "none", fontSize: 13, fontWeight: 500 } as const;

/** A resistor, 40 long, drawn from where the line has got to. */
const ZIGZAG = "l4 -6 7 12 7 -12 7 12 7 -12 4 6h4";

/** An arrowhead with its tip at (x, y), pointing at an angle (0 = right, 90 = down). */
function Head({ x, y, a, fill = INK }: { x: number; y: number; a: number; fill?: string }) {
  return <path d="M0 0L-9 -4.5V4.5Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={fill} stroke="none" />;
}

/** A label with a line from it to the part it names. */
function Tag({ x, y, to, children, end = false }: { x: number; y: number; to: [number, number]; children: string; end?: boolean }) {
  return (
    <>
      <path d={`M${end ? x + 3 : x - 3} ${y - 4}L${to[0]} ${to[1]}`} strokeWidth={1} />
      <text x={x} y={y} {...LABEL} textAnchor={end ? "end" : "start"}>
        {children}
      </text>
    </>
  );
}

/** A burner with its flame, the tip of the flame at (x, y). */
function Burner({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0c-9 12 -9 18 0 24c9 -6 9 -12 0 -24z" fill="#fdba74" stroke="#ea580c" strokeWidth={1.5} />
      <path d="M-5 26h10v44h-10zM-18 78c0 -6 8 -8 18 -8s18 2 18 8z" fill="#e2e8f0" />
    </g>
  );
}

const TENTACLES = "M-12 -40c-6 -14 -16 -14 -18 -26M-7 -44c-2 -14 -10 -18 -8 -30M0 -45c0 -12 4 -20 0 -32M7 -44c4 -12 12 -16 10 -28M12 -40c8 -10 18 -12 20 -24";
function Hydra({ x, children }: { x: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 100)`} stroke="#15803d">
      <path d={TENTACLES} strokeWidth={4} strokeLinecap="round" />
      <path d="M-13 -38c0 -10 26 -10 26 0c-2 16 8 24 6 46c-2 18 -8 28 -8 50c0 8 -22 8 -22 0c0 -22 -6 -32 -8 -50c-2 -22 8 -30 6 -46z" fill="#bbf7d0" />
      {children}
    </g>
  );
}

const MOULD = [
  { stalk: "M150 172C140 130 122 110 108 84", x: 105, y: 74 },
  { stalk: "M150 172C148 120 150 90 148 52", x: 148, y: 40 },
  { stalk: "M150 172C158 130 176 108 186 90", x: 190, y: 80 },
  { stalk: "M150 172C176 150 226 120 238 62", x: 240, y: 52 },
];

const DRAWINGS: Record<FigureId, { size: [number, number]; art: ReactNode }> = {
  "motor-rod": {
    size: [340, 250],
    art: (
      <>
        <path d="M300 24v196M262 220h72v12h-72z" stroke="#b45309" strokeWidth={5} />
        <path d="M190 34h110" stroke="#b45309" strokeWidth={5} />
        <path d="M196 82h-78a46 46 0 0 0 0 92h78v-24h-76a22 22 0 0 1 0 -44h76z" fill="#fca5a5" stroke="#b91c1c" />
        <text x="140" y="99" {...LABEL} fontWeight={700}>
          S
        </text>
        <text x="140" y="167" {...LABEL} fontWeight={700}>
          N
        </text>
        <path d="M182 146L240 104" stroke="#475569" strokeWidth={9} strokeLinecap="round" />
        <path d="M184 142V34M238 104V34" />
        <Head x={184} y={62} a={-90} />
        <Head x={238} y={82} a={90} />
        <path d="M184 34C120 -6 32 30 34 226H84M96 226H126M144 226H262V34H238" />
        <Head x={35} y={130} a={90} />
        <Head x={214} y={226} a={0} />
        <Head x={262} y={130} a={-90} />
        <path d="M84 214v24M96 219v14" />
        <text x="77" y="212" {...LABEL} textAnchor="end">
          −
        </text>
        <text x="100" y="212" {...LABEL}>
          +
        </text>
        <circle cx="135" cy="226" r="2.5" fill={INK} />
        <path d="M130 218a10 10 0 0 0 0 16M140 218a10 10 0 0 1 0 16" />
        <text x="130" y="212" {...LABEL}>
          K
        </text>
        <text x="198" y="151" {...LABEL} fontWeight={700}>
          A
        </text>
        <text x="246" y="102" {...LABEL} fontWeight={700}>
          B
        </text>
        <path d="M174 140H152" stroke="#0284c7" strokeWidth={2.5} />
        <Head x={148} y={140} a={180} fill="#0284c7" />
      </>
    ),
  },
  "glass-slab": {
    size: [320, 290],
    art: (
      <>
        <path d="M50 90H280V210H50Z" fill="#e0f2fe" />
        <g stroke="#1d4ed8">
          <path d="M80 14L130 90L182 210L232 286" />
        </g>
        <Head x={108} y={57} a={57} fill="#1d4ed8" />
        <Head x={158} y={155} a={67} fill="#1d4ed8" />
        <Head x={214} y={259} a={57} fill="#1d4ed8" />
        <path d="M130 90L254 278" stroke="#1d4ed8" strokeDasharray="5 5" strokeWidth={1.5} />
        <path d="M130 44V134M182 168V256" strokeDasharray="4 4" strokeWidth={1.2} />
        <path d="M130 66a24 24 0 0 0 -13 4M130 114a24 24 0 0 0 10 -2M182 186a24 24 0 0 0 -10 2M182 234a24 24 0 0 0 13 -4" strokeWidth={1.2} />
        {(
          [
            ["E", 66, 18],
            ["F", 88, 52],
            ["N", 134, 48],
            ["N′", 112, 140],
            ["O", 136, 86],
            ["A", 36, 92],
            ["B", 284, 92],
            ["C", 36, 216],
            ["D", 284, 216],
            ["M", 186, 172],
            ["M′", 160, 262],
            ["O′", 160, 224],
            ["H", 212, 284],
            ["i₁", 116, 62],
            ["r₁", 134, 130],
            ["i₂", 150, 182],
            ["r₂", 186, 250],
            ["Air", 254, 80],
            ["Glass", 236, 110],
            ["Air", 254, 230],
          ] as const
        ).map(([t, x, y], i) => (
          <text key={i} x={x} y={y} {...LABEL}>
            {t}
          </text>
        ))}
      </>
    ),
  },
  mimosa: {
    size: [340, 200],
    art: (
      <>
        <g stroke="#166534">
          <path d="M84 24V150" strokeWidth={3} />
          {[36, 54, 72, 90, 108, 126, 142].map((y, i) => {
            const w = [14, 20, 24, 25, 23, 18, 12][i];
            return (
              <g key={y} fill="#86efac" strokeWidth={1.2}>
                <ellipse cx={84 - w - 2} cy={y} rx={w} ry="7" />
                <ellipse cx={84 + w + 2} cy={y} rx={w} ry="7" />
              </g>
            );
          })}
          <path d="M226 26C262 40 276 86 270 152" strokeWidth={3} />
          {[
            [241, 38, 38],
            [252, 54, 55],
            [260, 72, 68],
            [266, 92, 76],
            [269, 112, 84],
            [270, 132, 90],
          ].map(([x, y, a]) => (
            <g key={y} transform={`translate(${x} ${y}) rotate(${a})`} fill="#86efac" strokeWidth={1.2}>
              <ellipse cx="13" cy="-4.5" rx="13" ry="3.5" transform="rotate(-8)" />
              <ellipse cx="13" cy="4.5" rx="13" ry="3.5" transform="rotate(8)" />
            </g>
          ))}
        </g>
        <path d="M150 90h32" />
        <Head x={190} y={90} a={0} />
        <text x="84" y="184" {...LABEL} textAnchor="middle">
          Before touching
        </text>
        <text x="256" y="184" {...LABEL} textAnchor="middle">
          After touching
        </text>
      </>
    ),
  },
  solenoid: {
    size: [340, 260],
    art: (
      <>
        <g stroke="#1d4ed8" strokeWidth={1.6}>
          <path d="M20 90C70 116 100 118 170 118S270 116 320 90M20 130H320M20 170C70 144 100 142 170 142S270 144 320 170" />
          <path d="M112 106C40 96 60 22 170 22S300 96 228 106M112 106H228" />
          <path d="M112 154C40 164 60 238 170 238S300 164 228 154M112 154H228" />
          <path d="M116 100C84 84 100 52 170 52S256 84 224 100M116 160C84 176 100 208 170 208S256 176 224 160" />
        </g>
        <Head x={56} y={108} a={22} fill="#1d4ed8" />
        <Head x={56} y={130} a={0} fill="#1d4ed8" />
        <Head x={56} y={152} a={-22} fill="#1d4ed8" />
        <Head x={300} y={101} a={-26} fill="#1d4ed8" />
        <Head x={304} y={130} a={0} fill="#1d4ed8" />
        <Head x={300} y={159} a={26} fill="#1d4ed8" />
        <Head x={164} y={22} a={180} fill="#1d4ed8" />
        <Head x={164} y={52} a={180} fill="#1d4ed8" />
        <Head x={164} y={208} a={180} fill="#1d4ed8" />
        <Head x={164} y={238} a={180} fill="#1d4ed8" />
        <g stroke="#c2410c" strokeWidth={2.5}>
          {[122, 134, 146, 158, 170, 182, 194, 206, 218].map((x) => (
            <ellipse key={x} cx={x} cy="130" rx="7" ry="32" />
          ))}
        </g>
        <path d="M118 158V186H156M166 186H184M202 186H222V158" />
        <path d="M156 176v20M161 181v10M166 176v20" />
        <circle cx="193" cy="186" r="2.5" fill={INK} />
        <path d="M188 178a10 10 0 0 0 0 16M198 178a10 10 0 0 1 0 16" />
        <text x="146" y="180" {...LABEL}>
          +
        </text>
        <text x="170" y="180" {...LABEL}>
          −
        </text>
        <text x="204" y="201" {...LABEL}>
          K
        </text>
        <text x="96" y="135" {...LABEL} fontWeight={700}>
          S
        </text>
        <text x="234" y="135" {...LABEL} fontWeight={700}>
          N
        </text>
      </>
    ),
  },
  "lead-nitrate": {
    size: [320, 250],
    art: (
      <>
        <g transform="translate(120 142) rotate(-32)">
          <path d="M-12 -104V0a12 12 0 0 0 24 0V-104M-15 -104H15" fill="#f8fafc" />
          <path d="M-12 -10h24v10a12 12 0 0 1 -24 0z" fill="#e2e8f0" />
          <path d="M-15 -78h30" stroke="#a16207" strokeWidth={6} />
          <path d="M-5 -112c-6 -8 6 -14 0 -24M5 -112c-6 -8 6 -14 0 -24" strokeWidth={1.5} stroke="#64748b" />
        </g>
        <path d="M92 72L166 44M96 80L170 54" stroke="#a16207" strokeWidth={3} />
        <Burner x={128} y={162} />
        <path d="M60 242h140" strokeWidth={3} />
        <Tag x={212} y={52} to={[172, 49]}>
          Tongs
        </Tag>
        <Tag x={212} y={96} to={[114, 108]}>
          Boiling tube
        </Tag>
        <Tag x={212} y={142} to={[132, 142]}>
          Lead nitrate
        </Tag>
        <Tag x={212} y={208} to={[136, 206]}>
          Burner
        </Tag>
      </>
    ),
  },
  "mixed-circuit": {
    size: [320, 262],
    art: (
      <>
        <path d={`M80 60V40H140${ZIGZAG}H240V60M80 60V80H140${ZIGZAG}H240V60`} />
        <path d="M80 60H40V105M40 135V206H84M102 206H120M240 60H280V107M280 143V206H240" />
        <path
          d={`M240 206V176H200M120 206V176H160${ZIGZAG}M120 206H160${ZIGZAG}H240M120 206V236H160${ZIGZAG}H240V206`}
        />
        <path d="M26 105h28M33 115h14M26 125h28M33 135h14" />
        <circle cx="280" cy="125" r="18" />
        <circle cx="93" cy="206" r="2.5" fill={INK} />
        <path d="M88 198a10 10 0 0 0 0 16M98 198a10 10 0 0 1 0 16" />
        <text x="280" y="130" {...LABEL} textAnchor="middle">
          A
        </text>
        <text x="58" y="112" {...LABEL}>
          +
        </text>
        <text x="58" y="140" {...LABEL}>
          −
        </text>
        <text x="93" y="192" {...LABEL} textAnchor="middle">
          K
        </text>
        <text x="160" y="28" {...LABEL} textAnchor="middle">
          R₁
        </text>
        <text x="160" y="68" {...LABEL} textAnchor="middle">
          R₂
        </text>
        <text x="180" y="165" {...LABEL} textAnchor="middle">
          R₃
        </text>
        <text x="180" y="196" {...LABEL} textAnchor="middle">
          R₄
        </text>
        <text x="180" y="256" {...LABEL} textAnchor="middle">
          R₅
        </text>
      </>
    ),
  },
  "bread-mould": {
    size: [320, 250],
    art: (
      <>
        <g stroke="#a16207" strokeWidth={4} strokeLinecap="round">
          {MOULD.map((m) => (
            <path key={m.x} d={m.stalk} />
          ))}
          <path d="M90 174H220M150 174C130 200 110 206 92 234M126 206C116 222 118 230 112 240M150 174C152 204 148 220 152 240M150 174C168 200 184 212 200 236M176 206C192 212 204 212 216 222M106 218C94 218 84 222 76 230" strokeWidth={3} />
        </g>
        {MOULD.map((m) => (
          <g key={m.x}>
            <circle cx={m.x} cy={m.y} r="13" fill="#fde68a" stroke="#a16207" />
            {[-5, 0, 5].map((d) => (
              <path key={d} d={`M${m.x + d} ${m.y - 5}v.1M${m.x + d} ${m.y + 1}v.1M${m.x + d} ${m.y + 7}v.1`} strokeWidth={2.4} strokeLinecap="round" />
            ))}
          </g>
        ))}
        <path d="M252 36v.1M260 28v.1M258 40v.1M268 34v.1M266 22v.1M250 24v.1M274 26v.1M276 42v.1M268 46v.1" strokeWidth={3.4} strokeLinecap="round" />
        <Tag x={264} y={78} to={[264, 48]}>
          Spores
        </Tag>
      </>
    ),
  },
  "steam-on-metal": {
    size: [350, 250],
    art: (
      <>
        <path d="M140 60H36a14 14 0 0 0 0 28H140" fill="#f8fafc" />
        <circle cx="38" cy="74" r="10" fill="#cbd5e1" stroke="#475569" strokeDasharray="3 2" />
        <path d="M84 80c-8 -14 6 -18 8 -8s10 8 10 -4" stroke="#475569" strokeWidth={3} />
        <path d="M136 57h16v34h-16z" fill="#fcd34d" stroke="#a16207" />
        <path d="M126 74H176C206 74 206 206 230 214C246 218 256 212 256 198" strokeWidth={7} />
        <path d="M126 74H176C206 74 206 206 230 214C246 218 256 212 256 198" strokeWidth={3.5} stroke="#fff" />
        <path d="M204 184h108v40a6 6 0 0 1 -6 6h-96a6 6 0 0 1 -6 -6z" fill="#bae6fd" fillOpacity={0.6} stroke="none" />
        <path d="M204 170v54a6 6 0 0 0 6 6h96a6 6 0 0 0 6 -6V170" />
        <path d="M242 204V122a14 14 0 0 1 28 0V204" fill="#fff" />
        <path d="M242 150h28v52h-28z" fill="#bae6fd" stroke="none" />
        <path d="M242 204V122a14 14 0 0 1 28 0V204M242 150h28" />
        <circle cx="254" cy="186" r="2.5" />
        <circle cx="260" cy="172" r="2.5" />
        <circle cx="253" cy="160" r="2.5" />
        <Burner x={38} y={94} />
        <path d="M144 57V34M144 91V176M116 176h56" stroke="#475569" strokeWidth={3} />
        <text x="6" y="34" {...LABEL}>
          Glass-wool
        </text>
        <text x="6" y="48" {...LABEL}>
          soaked in water
        </text>
        <Tag x={100} y={112} to={[95, 84]}>
          Metal
        </Tag>
        <Tag x={62} y={152} to={[45, 146]}>
          Burner
        </Tag>
        <Tag x={164} y={50} to={[150, 60]}>
          Cork
        </Tag>
        <Tag x={212} y={84} to={[199, 108]}>
          Delivery tube
        </Tag>
        <Tag x={280} y={126} to={[262, 130]}>
          Hydrogen
        </Tag>
        <Tag x={282} y={164} to={[266, 178]}>
          Water
        </Tag>
      </>
    ),
  },
  "hydra-budding": {
    size: [350, 190],
    art: (
      <>
        <Hydra x={50}>
          <path d="M19 6c10 -2 12 12 0 14" fill="#bbf7d0" />
        </Hydra>
        <Hydra x={158}>
          <path d="M17 4c18 -14 30 -12 30 -2s-12 18 -30 22" fill="#bbf7d0" />
          <path d="M44 -6l8 -8M47 0h10M46 8l8 5" strokeWidth={3} strokeLinecap="round" />
        </Hydra>
        <Hydra x={262}>
          <path d="M16 6C36 0 40 -14 50 -20C62 -24 68 -12 60 -4C46 10 34 22 14 26" fill="#bbf7d0" />
          <path d="M50 -20c-4 -10 0 -14 -2 -22M57 -22c2 -8 8 -10 8 -20M62 -17c8 -4 10 -12 16 -14M64 -10c8 2 12 -4 18 0" strokeWidth={3} strokeLinecap="round" />
        </Hydra>
        <Tag x={82} y={150} to={[76, 116]}>
          Bud
        </Tag>
        <Tag x={86} y={16} to={[70, 30]}>
          Tentacles
        </Tag>
      </>
    ),
  },
  conductivity: {
    size: [330, 270],
    art: (
      <>
        <path d="M52 154H188V244a8 8 0 0 1 -8 8H60a8 8 0 0 1 -8 -8z" fill="#bae6fd" stroke="none" />
        <path d="M46 100l6 8V244a8 8 0 0 0 8 8H180a8 8 0 0 0 8 -8V100M52 154H188" />
        <path d="M80 76h10V220H80zM150 76h10V220H150z" fill="#94a3b8" />
        <path d="M85 76V42H60V26H92M100 26H124M148 26H158M176 26H188V42H155V76" />
        <path d="M92 14v24M100 19v14" />
        <circle cx="136" cy="22" r="12" fill="#fef08a" />
        <path d="M128 30l4 -10 4 6 4 -6 4 10" strokeWidth={1.4} />
        <circle cx="167" cy="26" r="2.5" fill={INK} />
        <path d="M162 18a10 10 0 0 0 0 16M172 18a10 10 0 0 1 0 16" />
        <text x="80" y="12" {...LABEL}>
          +
        </text>
        <text x="104" y="12" {...LABEL}>
          −
        </text>
        <Tag x={42} y={34} to={[88, 26]} end>
          Battery
        </Tag>
        <Tag x={210} y={14} to={[148, 16]}>
          Bulb
        </Tag>
        <Tag x={210} y={40} to={[176, 30]}>
          Switch
        </Tag>
        <Tag x={210} y={114} to={[188, 116]}>
          Beaker
        </Tag>
        <Tag x={210} y={142} to={[160, 140]}>
          Graphite rod
        </Tag>
        <Tag x={210} y={186} to={[176, 190]}>
          Salt solution
        </Tag>
        <text x="210" y="202" {...LABEL}>
          under test
        </text>
      </>
    ),
  },
};

/** One of the diagrams of the guess papers, on its own white card so it reads in dark mode too. */
export function Figure({ id }: { id: FigureId }) {
  const { size, art } = DRAWINGS[id];
  return (
    <svg
      role="img"
      aria-label={FIGURES[id]}
      viewBox={`-6 -6 ${size[0] + 12} ${size[1] + 12}`}
      className="h-auto w-full max-w-md rounded-xl border border-slate-200"
      fill="none"
      stroke={INK}
      strokeWidth={2}
      strokeLinejoin="round"
    >
      <rect x="-6" y="-6" width={size[0] + 12} height={size[1] + 12} fill="#ffffff" stroke="none" />
      {art}
    </svg>
  );
}
