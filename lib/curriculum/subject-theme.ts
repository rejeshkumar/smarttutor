// One colour per subject, used for the Continue card, progress rings and the subject switch, so a
// learner can tell where they are by colour alone. Class names are spelled out for Tailwind.

export type SubjectTheme = {
  /** Solid fill: dots, rings, bars. */
  fill: string;
  /** Text on a light background. */
  text: string;
  /** The Continue card's background. */
  card: string;
  /** Raw colour for conic-gradient rings. */
  hex: string;
};

const SCIENCE: SubjectTheme = { fill: "bg-science-600", text: "text-science-700", card: "bg-science-700", hex: "#0e9384" };
const MATHS: SubjectTheme = { fill: "bg-maths-600", text: "text-maths-700", card: "bg-maths-700", hex: "#6b4cf6" };
const OTHER: SubjectTheme = { fill: "bg-brand-600", text: "text-brand-700", card: "bg-brand-700", hex: "#2563eb" };

export function subjectTheme(subject: string): SubjectTheme {
  const s = subject.toLowerCase();
  if (s.includes("science")) return SCIENCE;
  if (s.includes("math")) return MATHS;
  return OTHER;
}
