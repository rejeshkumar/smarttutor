// Things to do while the AI sets a board-style paper (about a minute): quick warm-up sums, maths
// facts, board exam tips and lines from Tara. All written here, not AI, so they show instantly
// and cost nothing. Keep every answer checkable by a Class 9 or 10 learner.

export type WarmUp = { q: string; options: string[]; answer: number; why: string };

export const WARM_UPS: WarmUp[] = [
  { q: "25 × 4 × 7 = ?", options: ["700", "175", "1,000", "740"], answer: 0, why: "25 × 4 = 100 first, then × 7. Pair numbers that make 100." },
  { q: "Which of these is irrational?", options: ["√16", "0.75", "√2", "22/7"], answer: 2, why: "√16 = 4 and 22/7 is a fraction. √2 can't be written as p/q." },
  { q: "What comes next? 2, 6, 12, 20, 30, …", options: ["40", "42", "36", "44"], answer: 1, why: "They are 1×2, 2×3, 3×4, 4×5, 5×6, so next is 6×7 = 42." },
  { q: "The angles of a quadrilateral add up to…", options: ["180°", "270°", "360°", "540°"], answer: 2, why: "A diagonal splits it into two triangles: 2 × 180° = 360°." },
  { q: "111 × 111 = ?", options: ["12,221", "12,321", "11,211", "13,321"], answer: 1, why: "11 × 11 = 121 and 111 × 111 = 12321. Try 1111 × 1111!" },
  { q: "If x + 1/x = 2, then x = ?", options: ["2", "0", "−1", "1"], answer: 3, why: "1 + 1/1 = 2. (Multiply by x: x² − 2x + 1 = 0, so (x − 1)² = 0.)" },
  { q: "HCF of 12 and 18?", options: ["6", "3", "36", "2"], answer: 0, why: "12 = 2² × 3 and 18 = 2 × 3², so HCF = 2 × 3 = 6." },
  { q: "1 + 2 + 3 + … + 10 = ?", options: ["45", "50", "55", "100"], answer: 2, why: "Pair 1+10, 2+9, … : five pairs of 11 = 55." },
  { q: "A triangle with sides 3 cm, 4 cm and 5 cm is…", options: ["Equilateral", "Right-angled", "Obtuse-angled", "Isosceles"], answer: 1, why: "3² + 4² = 9 + 16 = 25 = 5², so Pythagoras says it has a right angle." },
  { q: "99² = ?", options: ["9,801", "9,901", "9,081", "8,991"], answer: 0, why: "(100 − 1)² = 10000 − 200 + 1 = 9801." },
  { q: "Degree of 3x² + 5x³ − 7?", options: ["2", "5", "3", "1"], answer: 2, why: "The degree is the highest power of x, which is 3." },
  { q: "Distance of the point (3, 4) from the origin?", options: ["7", "5", "12", "1"], answer: 1, why: "√(3² + 4²) = √25 = 5." },
  { q: "A fair coin is tossed once. P(head) = ?", options: ["1", "0", "1/4", "1/2"], answer: 3, why: "One good outcome out of two equally likely ones." },
  { q: "The smallest prime number is…", options: ["0", "1", "2", "3"], answer: 2, why: "1 is not prime, and 2 is the only even prime." },
  { q: "0.333… (3 recurring) as a fraction?", options: ["3/10", "1/3", "33/100", "3/9"], answer: 1, why: "Let x = 0.333…, then 10x − x = 3, so x = 3/9 = 1/3." },
  { q: "How many diagonals does a hexagon have?", options: ["6", "9", "12", "8"], answer: 1, why: "n(n − 3)/2 = 6 × 3 / 2 = 9." },
  { q: "Mean of 2, 4, 6, 8, 10?", options: ["5", "6", "7", "30"], answer: 1, why: "Sum 30, five numbers: 30 ÷ 5 = 6." },
  { q: "A clock shows 3:00. Angle between the hands?", options: ["90°", "45°", "120°", "60°"], answer: 0, why: "Each hour mark is 360° ÷ 12 = 30°, and 3 × 30° = 90°." },
  { q: "15% of 200 = ?", options: ["15", "20", "30", "35"], answer: 2, why: "10% is 20 and 5% is 10, so 15% is 30." },
  { q: "48 ÷ 0.5 = ?", options: ["24", "96", "48.5", "9.6"], answer: 1, why: "Dividing by a half is the same as doubling." },
  { q: "Double a number and add 4 to get 20. The number is…", options: ["12", "10", "8", "6"], answer: 2, why: "2x + 4 = 20, so 2x = 16 and x = 8." },
  { q: "(a + b)² − (a − b)² = ?", options: ["2ab", "4ab", "2b²", "0"], answer: 1, why: "a² + 2ab + b² − (a² − 2ab + b²) = 4ab." },
];

export const FACTS: string[] = [
  "Brahmagupta wrote down rules for zero as a number, like a − a = 0, back in 628 CE.",
  "Aryabhata worked out π ≈ 3.1416 around 499 CE, over a thousand years before calculators.",
  "1729 is the Ramanujan number: the smallest number that is a sum of two cubes in two ways. 1³ + 12³ = 9³ + 10³.",
  "111111111 × 111111111 = 12345678987654321. Try it on a calculator!",
  "Euclid proved over 2,000 years ago that the primes never run out.",
  "In a class of just 23 students, there's a better than even chance that two share a birthday.",
  "Take any 4-digit number (not all the same digit). Arrange its digits big to small, subtract small to big, and repeat. You always reach 6174, Kaprekar's number, in at most 7 steps.",
  "Bees build hexagons because they cover a flat surface using the least wax for the space. Mathematicians only proved this in 1999.",
  "Every even number above 2 seems to be a sum of two primes (like 10 = 3 + 7), but nobody has proved it yet. It's called Goldbach's conjecture.",
  "The Baudhayana Sulba Sutra, an ancient Indian text on building fire altars, describes the rule we now call Pythagoras' theorem.",
  "A pizza with radius z and thickness a has volume pi·z·z·a. Maths has jokes too.",
  "√2 can never be written as a fraction. The Greeks who found this were so shocked, legend says they kept it a secret.",
  "The word “algebra” comes from al-jabr, from a book by al-Khwarizmi written around 820 CE.",
  "Fold a piece of paper in half 42 times (if you could) and it would be thick enough to reach the Moon.",
];

export const TIPS: string[] = [
  "Show every step. CBSE gives marks for each step, so a slip in the last line doesn't cost you the whole question.",
  "Use the 15-minute reading time to plan: tick the questions you're sure of and start with those.",
  "Roughly 2 minutes a mark: a 5-mark question deserves about 10 minutes, a 1-mark MCQ about 1–2.",
  "In an OR choice, pick the one you can finish completely, not the one that just looks shorter.",
  "In geometry, draw the figure. A correct figure carries marks of its own.",
  "In proofs, write the reason beside each step: Given, SAS, alternate angles, and so on.",
  "Assertion-Reason: check if A is true, then if R is true, then if R really explains A.",
  "Case studies: read the passage once, underline the numbers, then go part by part.",
  "Write units in final answers: cm², ₹, km/h. Examiners look for them.",
  "Stuck for more than 2 minutes? Move on and come back. Fresh eyes find the trick.",
  "A different correct method gets full marks too. Use the one you trust.",
  "Keep 10 minutes at the end to check your answers and any question you skipped.",
];

/** Tara's lines while the paper is being set: short, warm, never about the wait being long. */
export const TARA_LINES: string[] = [
  "Deep breath. You've practised for this!",
  "Mistakes in a practice paper are free lessons. Make them here, not in the board exam.",
  "Every paper you sit makes the real one feel a little more familiar.",
  "Try a warm-up while I set your paper. Your brain likes a stretch first!",
  "Toppers aren't born. They sit papers like this one.",
  "Read each question twice and write once. You've got this.",
  "I'm putting in some case studies. Those are fun, promise!",
  "Slow and neat beats fast and messy in a board exam.",
];

/** Steps shown in the progress tracker, with the second they start at (paper takes ~a minute). */
export const STAGES: Array<{ from: number; label: string }> = [
  { from: 0, label: "Sharing marks between chapters" },
  { from: 15, label: "Writing questions and OR choices" },
  { from: 35, label: "Adding case studies" },
  { from: 50, label: "Writing the marking scheme" },
];

/** A progress figure that moves quickly at first and slows near the end, never claiming 100%. */
export function progressAt(seconds: number): number {
  return Math.min(96, Math.round(100 * (1 - Math.exp(-seconds / 28))));
}

/** A copy of a list in random order (Fisher–Yates). */
export function shuffled<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------------------------------------------------------------------------
// Science: the same kinds of things for a Science paper (Class 9 and 10 NCERT).
// ---------------------------------------------------------------------------
export const SCIENCE_WARM_UPS: WarmUp[] = [
  { q: "pH of pure water at room temperature?", options: ["0", "7", "14", "1"], answer: 1, why: "Pure water is neutral: pH 7. Below 7 is acidic, above 7 is basic." },
  { q: "Which gas turns lime water milky?", options: ["Oxygen", "Hydrogen", "Carbon dioxide", "Nitrogen"], answer: 2, why: "CO₂ + Ca(OH)₂ → CaCO₃ (white, insoluble) + H₂O." },
  { q: "SI unit of electric current?", options: ["Volt", "Ohm", "Watt", "Ampere"], answer: 3, why: "Current is measured in amperes (A); volt is potential difference, ohm is resistance." },
  { q: "Where does photosynthesis happen in a leaf cell?", options: ["Mitochondria", "Chloroplast", "Nucleus", "Vacuole"], answer: 1, why: "Chloroplasts hold chlorophyll, which captures light energy." },
  { q: "The 'powerhouse of the cell' is the…", options: ["Ribosome", "Golgi body", "Mitochondrion", "Lysosome"], answer: 2, why: "Mitochondria release energy from food as ATP." },
  { q: "Rust is mainly…", options: ["Iron oxide", "Iron sulphide", "Iron carbonate", "Pure iron"], answer: 0, why: "Iron reacts with oxygen and water to form hydrated iron(III) oxide." },
  { q: "A concave lens always forms an image that is…", options: ["Real and inverted", "Virtual and diminished", "Real and enlarged", "Virtual and enlarged"], answer: 1, why: "A diverging lens gives a virtual, erect, smaller image for any object position." },
  { q: "V = 12 V, R = 4 Ω. Current I = ?", options: ["48 A", "3 A", "0.33 A", "16 A"], answer: 1, why: "Ohm's law: I = V/R = 12/4 = 3 A." },
  { q: "Tall (TT) × dwarf (tt) pea plants. The F1 plants are…", options: ["All dwarf", "Half tall, half dwarf", "All tall", "3 tall : 1 dwarf"], answer: 2, why: "Every F1 plant is Tt, and tall (T) is dominant." },
  { q: "Which is NOT a mixture?", options: ["Air", "Sea water", "Brass", "Distilled water"], answer: 3, why: "Distilled water is a pure compound, H₂O. Brass is an alloy, a mixture of copper and zinc." },
  { q: "The danger sign of a short circuit is that the current…", options: ["Drops to zero", "Rises sharply", "Changes direction", "Stays the same"], answer: 1, why: "Resistance falls almost to zero, so a very large current flows and the fuse melts." },
  { q: "Speed of sound is fastest in…", options: ["Air", "Water", "Steel", "Vacuum"], answer: 2, why: "Sound travels fastest in solids, slower in liquids, slower still in gases, and not at all in vacuum." },
  { q: "Which hormone is called the 'emergency hormone'?", options: ["Insulin", "Thyroxine", "Adrenaline", "Growth hormone"], answer: 2, why: "Adrenaline gets the body ready to face danger: faster heartbeat, more blood to muscles." },
  { q: "Baking soda is…", options: ["Na₂CO₃", "NaHCO₃", "NaOH", "NaCl"], answer: 1, why: "Sodium hydrogen carbonate. Washing soda is Na₂CO₃·10H₂O." },
  { q: "Energy flowing to the next trophic level is about…", options: ["1%", "10%", "50%", "90%"], answer: 1, why: "The 10% law: most energy is lost as heat at each level." },
  { q: "Which part of the eye controls how much light enters?", options: ["Cornea", "Retina", "Iris", "Lens"], answer: 2, why: "The iris changes the size of the pupil." },
  { q: "Atomic number of carbon?", options: ["12", "4", "6", "8"], answer: 2, why: "Carbon has 6 protons (and mass number 12)." },
  { q: "A force of 10 N moves a box 3 m in its direction. Work done?", options: ["30 J", "13 J", "3.3 J", "0 J"], answer: 0, why: "W = F × s = 10 × 3 = 30 J." },
];

export const SCIENCE_FACTS: string[] = [
  "Your blood vessels, laid end to end, would go around the Earth more than twice.",
  "C. V. Raman won the Nobel Prize in 1930 for the Raman effect, found with simple equipment in Kolkata.",
  "The sky is blue because air scatters blue light more than red. At sunset the light travels through more air, so we see the reds.",
  "Bananas are a little radioactive, thanks to potassium-40. You'd need about ten million at once for it to matter.",
  "A rainbow is really a full circle. From the ground we only see the top half.",
  "Gold is so unreactive that gold coins from 2,000 years ago still shine.",
  "Mendel worked out the laws of heredity with about 28,000 pea plants, decades before anyone knew about DNA.",
  "Lightning heats the air around it to about 30,000 °C, hotter than the surface of the Sun.",
  "Diamond and graphite (pencil lead) are both pure carbon. Only the way the atoms join is different.",
  "A single tree can lift hundreds of litres of water a day from its roots to its leaves, pulled up by transpiration.",
  "Jagadish Chandra Bose showed over 100 years ago that plants respond to stimuli, with instruments he built himself.",
  "Sound needs a medium, so space is silent. Astronauts talk by radio.",
  "Your stomach makes hydrochloric acid with a pH of about 1 to 2. A layer of mucus stops it from digesting the stomach itself.",
  "Electric eels can make about 600 volts, nearly three times a household socket in India.",
];

export const SCIENCE_TIPS: string[] = [
  "Write balanced chemical equations. An unbalanced one loses ½ mark in the board exam.",
  "Numericals: formula, then values with units, then the answer with its unit. Each step has marks.",
  "Draw diagrams with a pencil and label them clearly. Labels carry marks of their own.",
  "Ray diagrams: put arrows on every ray. Missing arrows cost ½ mark.",
  "\"Give reason\" questions: write the cause, not just the fact. Use \"because\".",
  "Differences: write them as a table, point against point, the way the marking scheme does.",
  "Assertion-Reason: check if A is true, then if R is true, then if R really explains A.",
  "Case-based questions: read the passage once, underline the key facts, then answer part by part.",
  "In an OR choice, pick the one you can finish completely, not the one that just looks shorter.",
  "Use NCERT words: examiners look for key terms like 'tropism', 'displacement reaction', 'refractive index'.",
  "Roughly 2 minutes a mark: a 5-mark question deserves about 10 minutes, a 1-mark MCQ about 1–2.",
  "Keep 10 minutes at the end to check your answers and any question you skipped.",
];

/** The warm-ups, facts and tips for a Maths or a Science paper. */
export function waitingFun(style: "maths" | "science") {
  return style === "science"
    ? { warmUps: SCIENCE_WARM_UPS, facts: SCIENCE_FACTS, tips: SCIENCE_TIPS }
    : { warmUps: WARM_UPS, facts: FACTS, tips: TIPS };
}
