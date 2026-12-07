import { z } from "zod";

/**
 * A lesson page's picture: an icon plus an optional simple diagram, stored as data (not SVG
 * or HTML) so it always renders in the app's own style and can't carry scripts. The AI drafts
 * it; admins can edit or remove it.
 *
 * Diagram kinds:
 * - steps:   a process in order (A → B → C)
 * - cycle:   a process that loops back to the start (water cycle)
 * - compare: two things side by side; columns name them, each item is one row (label = left, detail = right)
 * - facts:   a few separate ideas, each a card with an emoji
 * - labels:  the parts of one thing (parts of a cell), each with what it does
 */
export const DIAGRAM_KINDS = ["steps", "cycle", "compare", "facts", "labels"] as const;
export type DiagramKind = (typeof DIAGRAM_KINDS)[number];

const short = (max: number) => z.string().trim().min(1).max(max);
const maybe = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v ? v : null));

/** One emoji (or a short emoji sequence); anything longer is dropped rather than shown. */
const emoji = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => (v && v.length <= 16 && !/[A-Za-z0-9<>]/.test(v) ? v : null));

/**
 * Animations built into the app (components/lesson/animations). Add one by writing its
 * component and listing it here; admins and the AI can then attach it to a lesson page.
 */
export const ANIMATIONS = {
  distillation: "Distillation: separating a liquid by boiling and condensing it",
  "paper-chromatography": "Paper chromatography: ink colours climbing paper at different speeds",
  filtration: "Filtration: filter paper keeps sand back while clear water drips through",
  evaporation: "Evaporation: water leaves a heated salt solution as vapour, salt is left behind",
  crystallization: "Crystallization: a hot saturated solution cools and pure crystals grow",
  "tyndall-effect": "Tyndall effect: a light beam is seen in a colloid but not in a true solution",
  dissolving: "Dissolving: sugar breaks into tiny particles that spread evenly through water",
  centrifugation: "Centrifugation: fast spinning sends heavier particles down and cream up",
  sublimation: "Sublimation: camphor turns straight to vapour and forms solid again on a cool funnel",
  "magnetic-separation": "Magnetic separation: a magnet pulls iron filings out of sand",
  "separating-funnel": "Separating funnel: oil floats on water and the water drains out first",
  osmosis: "Osmosis: water moves into a cell in pure water and out of it in salty water",
  mitosis: "Cell division (mitosis): chromosomes copy, separate, and one cell becomes two identical cells",
  budding: "Budding: a bud grows on a parent (yeast, hydra) and breaks off as a new organism",
  pollination: "Pollination: a bee carries pollen from one flower's anther to another flower's stigma",
  displacement: "Distance vs displacement: a winding path compared with the straight line from start to end",
  acceleration: "Acceleration: a car speeding up, covering more distance each second, velocity growing",
  "circular-motion": "Uniform circular motion: constant speed, velocity along the tangent keeps changing direction",
  "balanced-forces": "Balanced vs unbalanced forces: a tug of war, net force and movement",
  friction: "Friction: the same push on rough and smooth surfaces",
  "action-reaction": "Newton's third law: action and reaction, a balloon rocket",
  inertia: "Inertia and Newton's first law: a coin stays put when the card is flicked away",
  "pendulum-energy": "Kinetic and potential energy swapping in a swinging pendulum; conservation of mechanical energy",
  lever: "Lever: effort, load, fulcrum and mechanical advantage",
  pulley: "Fixed pulley: pulling down lifts a load up",
  "gold-foil": "Rutherford's gold foil (alpha scattering) experiment and the nucleus",
  "bohr-model": "Bohr model: electrons in fixed shells (sodium 2,8,1), electronic configuration, valence electrons",
  "ionic-bond": "Ionic bonding: sodium gives an electron to chlorine, forming Na+ and Cl- ions",
  "covalent-bond": "Covalent bonding: two hydrogen atoms share a pair of electrons",
  "conservation-of-mass": "Law of conservation of mass: a reaction in a closed flask on a balance, mass unchanged",
  "sound-wave": "How sound travels: a vibrating tuning fork makes compressions and rarefactions in air",
  echo: "Echo and SONAR: a sound pulse reflects off the sea bed; depth from echo time",
  "water-cycle": "The water cycle: evaporation, condensation, precipitation, collection",
  "sea-breeze": "Sea and land breezes (convection): warm air rises over land, cool air flows in; also mountain/valley breezes",
  "carbon-cycle": "The carbon cycle: photosynthesis, respiration, burning fuels",
} as const;
export type AnimationKey = keyof typeof ANIMATIONS;
export const ANIMATION_KEYS = Object.keys(ANIMATIONS) as AnimationKey[];

const animation = z
  .unknown()
  .optional()
  .transform((v): AnimationKey | null => (typeof v === "string" && v in ANIMATIONS ? (v as AnimationKey) : null));

export const DiagramItem = z.object({
  emoji,
  label: short(80),
  detail: maybe(240),
});

export const Diagram = z
  .object({
    kind: z.enum(DIAGRAM_KINDS),
    title: short(120),
    columns: z
      .array(short(40))
      .nullable()
      .optional()
      .transform((v): [string, string] | null => (v && v.length >= 2 ? [v[0], v[1]] : null)),
    items: z
      .array(DiagramItem)
      .min(2)
      .transform((v) => v.slice(0, 8)),
  })
  .refine((d) => d.kind !== "compare" || d.columns !== null, {
    message: "A comparison needs two column names",
    path: ["columns"],
  });
export type Diagram = z.infer<typeof Diagram>;

export const LessonVisual = z.object({
  icon: emoji,
  animation,
  diagram: Diagram.nullable().optional().transform((v) => v ?? null),
});
export type LessonVisual = z.infer<typeof LessonVisual>;

/**
 * Read a stored or AI-drafted visual. Each part is checked on its own, so a bad diagram doesn't
 * cost the icon; anything malformed becomes null so a bad row never breaks a lesson.
 */
export function parseVisual(raw: unknown): LessonVisual | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const icon = emoji.safeParse(r.icon).data ?? null;
  const anim = animation.safeParse(r.animation).data ?? null;
  const diagram = r.diagram ? (Diagram.safeParse(r.diagram).data ?? null) : null;
  return icon || anim || diagram ? { icon, animation: anim, diagram } : null;
}

/** JSON Schema for structured output (nullable via anyOf, which every provider accepts). */
const nullableString = { anyOf: [{ type: "string" }, { type: "null" }] } as const;
export const LESSON_VISUAL_JSON_SCHEMA = {
  anyOf: [
    {
      type: "object",
      additionalProperties: false,
      required: ["icon", "animation", "diagram"],
      properties: {
        icon: { ...nullableString, description: "One emoji that fits the page" },
        animation: {
          anyOf: [{ type: "string", enum: [...ANIMATION_KEYS] }, { type: "null" }],
          description: "A built-in animation, only when the page is about exactly that",
        },
        diagram: {
          anyOf: [
            {
              type: "object",
              additionalProperties: false,
              required: ["kind", "title", "columns", "items"],
              properties: {
                kind: { type: "string", enum: [...DIAGRAM_KINDS] },
                title: { type: "string" },
                columns: {
                  anyOf: [{ type: "array", items: { type: "string" } }, { type: "null" }],
                  description: "Only for compare: the two things being compared",
                },
                items: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    required: ["emoji", "label", "detail"],
                    properties: {
                      emoji: nullableString,
                      label: { type: "string" },
                      detail: nullableString,
                    },
                  },
                },
              },
            },
            { type: "null" },
          ],
        },
      },
    },
    { type: "null" },
  ],
} as const;

/** Shared guidance on drawing a page's visual, used by chapter drafting and by "add diagrams". */
export const VISUAL_GUIDANCE = `Visual (for each lesson page)
- icon: one emoji that fits the page's idea (for example 🔬 for a microscope, ⚡ for energy).
- diagram: a simple picture of the page's idea, or null if a diagram would not help. Pick the kind that fits:
  - steps: a process in order (2 to 6 items).
  - cycle: a process that loops back to its start.
  - compare: two things side by side. columns names the two things; each item is one row, label = the first thing, detail = the second.
  - facts: 2 to 6 separate ideas, each with an emoji.
  - labels: the parts of one thing, label = the part, detail = what it does.
- Keep labels under 6 words and details under 20 words, in simple English. Each item may have one emoji.
- Use only facts from the chapter. Most pages should have a diagram; skip it only when it would just repeat the text.
- animation: the app has these built-in animations: ${ANIMATION_KEYS.map((k) => `"${k}" (${ANIMATIONS[k]})`).join(", ")}. Set it on each page whose idea one of these shows (a page about solutions vs colloids can use "tyndall-effect"), else null.`;
