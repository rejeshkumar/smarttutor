/**
 * Question and answer text with tables and diagrams. Pure code, so it is unit-tested.
 *
 * Text is plain, with two additions, each on lines of its own:
 *   | Metal | Ore |          rows of a table; the first row is its heading
 *   | Zinc  | Calamine |
 *   [[figure: hydra-budding]]   one of the diagrams drawn in components/papers/Figure.tsx
 */

/** The diagrams there are, with what each one shows (read out, and told to the AI marker). */
export const FIGURES = {
  "motor-rod":
    "An aluminium rod AB hangs from two wires between the poles of a horse-shoe magnet, with S above and N below. The wires join a battery and a key K. The current flows from B to A, and a small arrow near A points left, away from the magnet's gap.",
  "glass-slab":
    "Ray EF meets the top face AB of a glass slab ABCD at O, bends towards the normal NN′, crosses the slab, meets the bottom face CD at O′, bends away from the normal MM′ and leaves as O′H. The angles are i₁ and r₁ at O, and i₂ and r₂ at O′.",
  mimosa: "Two drawings of the same Mimosa leaf: before touching, its leaflets are spread open; after touching, they are folded and drooping.",
  solenoid:
    "Magnetic field lines of a solenoid joined to a battery and key K: parallel straight lines inside the coil from S on the left to N on the right, and closed loops outside from N back to S.",
  "lead-nitrate": "Lead nitrate in a boiling tube, held with tongs, is heated over a burner. Fumes come out of the tube.",
  "mixed-circuit":
    "A circuit: R₁ and R₂ in parallel, in series with an ammeter, with R₃, R₄ and R₅ in parallel, with a key K and with a battery.",
  "bread-mould": "Bread mould: branching threads at the bottom, upright stalks with a round blob on top of each, and one blob bursting to let out spores.",
  "steam-on-metal":
    "Glass-wool soaked in water at the closed end of a test tube is heated by a burner. Steam passes over a metal sample, and the gas goes through a delivery tube to be collected over water.",
  "hydra-budding": "Three stages of a Hydra: a small bump (bud) on its body, a larger bud, and a small Hydra with its own tentacles joined to the parent.",
  conductivity: "Two graphite rods dip in a beaker of the salt solution under test. They are joined to a battery, a bulb and a switch.",
} as const;
export type FigureId = keyof typeof FIGURES;

export type RichBlock = { type: "text"; text: string } | { type: "table"; rows: string[][] } | { type: "figure"; id: FigureId };

const FIGURE_LINE = /^\[\[figure: ([a-z0-9-]+)\]\]$/;
const TABLE_LINE = /^\| .* \|$/;

/** The figure named on a line, or null; undefined when the line names a figure that doesn't exist. */
export function figureOnLine(line: string): FigureId | null | undefined {
  const m = line.trim().match(FIGURE_LINE);
  if (!m) return null;
  return Object.hasOwn(FIGURES, m[1]) ? (m[1] as FigureId) : undefined;
}

/** Split text into paragraphs of plain text, tables and figures, in order. */
export function richBlocks(text: string): RichBlock[] {
  const out: RichBlock[] = [];
  for (const line of text.split("\n")) {
    const last = out.at(-1);
    const figure = figureOnLine(line);
    if (figure === undefined) continue;
    if (figure) {
      out.push({ type: "figure", id: figure });
    } else if (TABLE_LINE.test(line.trim())) {
      const row = line.trim().slice(1, -1).split(" | ").map((c) => c.trim());
      if (last?.type === "table") last.rows.push(row);
      else out.push({ type: "table", rows: [row] });
    } else if (last?.type === "text") {
      last.text += `\n${line}`;
    } else if (line.trim()) {
      out.push({ type: "text", text: line });
    }
  }
  return out;
}

/** The same text with each figure in words, for the AI marker. */
export function plainText(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const figure = figureOnLine(line);
      return figure ? `(Figure: ${FIGURES[figure]})` : line;
    })
    .join("\n");
}
