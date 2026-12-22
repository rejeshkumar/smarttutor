import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 9: Atomic Foundations of Matter */
export const ch09: BankChapter = {
  match: /atomic foundations|atoms and molecules/i,
  mcq: [
    mcq("5 g of calcium carbonate breaks down completely to give 2.8 g of calcium oxide and carbon dioxide. The mass of carbon dioxide is", "2.2 g", "7.8 g", "2.8 g", "5 g", "By the law of conservation of mass, 5 − 2.8 = 2.2 g."),
    mcq("A covalent bond is formed by", "sharing of electrons", "transfer of electrons", "sharing of protons", "loss of neutrons", "Atoms in a covalent bond share pairs of electrons."),
    mcq("The chemical formula of aluminium oxide is", "Al₂O₃", "AlO", "Al₃O₂", "AlO₃", "Aluminium has valency 3 and oxygen 2, so two Al³⁺ ions combine with three O²⁻ ions."),
    mcq("The molecular mass of water (H = 1 u, O = 16 u) is", "18 u", "17 u", "34 u", "10 u", "2 × 1 + 16 = 18 u."),
    mcq("Which of these is an ionic compound?", "Sodium chloride", "Water", "Methane", "Carbon dioxide", "Sodium gives an electron to chlorine, and the ions formed attract each other."),
    mcq("A sodium ion, Na⁺, is formed when a sodium atom", "loses one electron", "gains one electron", "loses one proton", "gains one proton", "Losing one electron leaves one more proton than electrons."),
    mcq("The ratio by mass of hydrogen to oxygen in pure water is always 1 : 8. This shows the law of", "definite proportions", "conservation of energy", "conservation of mass", "motion", "A compound always has the same elements in the same ratio by mass."),
    mcq("Which bond is present between the two atoms of a nitrogen molecule, N₂?", "A triple bond", "A single bond", "A double bond", "An ionic bond", "Each nitrogen atom needs three electrons, so three pairs are shared."),
    mcq("The formula of the compound formed by Ca²⁺ and Br⁻ is", "CaBr₂", "CaBr", "Ca₂Br", "Ca₂Br₂", "Two Br⁻ ions are needed to balance the charge on one Ca²⁺ ion."),
    mcq("Which statement about ionic compounds is correct?", "They conduct electricity when molten", "They conduct electricity when solid", "They have very low melting points", "They are made of molecules", "In the molten state the ions are free to move and can carry charge."),
  ],
  ar: [
    ar("Solid sodium chloride does not conduct electricity.", "The ions in solid sodium chloride are held in fixed positions.", 0, "Ions must be able to move to carry a current, and in the solid they are fixed."),
    ar("The formula unit mass is used for sodium chloride in place of molecular mass.", "Sodium chloride is a covalent compound.", 2, "Sodium chloride is ionic. It has no separate molecules, which is why we use its formula unit."),
  ],
  two: [
    q("Write the formulas of (i) aluminium nitrate, (ii) calcium oxide, (iii) ammonium chloride, (iv) potassium sulfate.", "(i) Al(NO₃)₃ (ii) CaO (iii) NH₄Cl (iv) K₂SO₄", "½ Al(NO₃)₃ | ½ CaO | ½ NH₄Cl | ½ K₂SO₄"),
    q("Find the formula unit mass of ammonium nitrate, NH₄NO₃. (N = 14 u, H = 1 u, O = 16 u)", "= 2 × 14 + 4 × 1 + 3 × 16\n= 28 + 4 + 48 = 80 u", "1 Correct set-up | 1 80 u"),
    q("Define a cation and an anion. Give one example of each.", "A cation is a positively charged ion formed when an atom loses electrons, such as Na⁺.\nAn anion is a negatively charged ion formed when an atom gains electrons, such as Cl⁻.", "1 Cation with example | 1 Anion with example"),
    q("9 g of water gives 1 g of hydrogen and 8 g of oxygen. What masses of hydrogen and oxygen will 36 g of water give? Name the law used.", "Hydrogen = 36 × 1/9 = 4 g; oxygen = 36 × 8/9 = 32 g\nLaw of definite (constant) proportions", "1 4 g and 32 g | 1 Law of definite proportions"),
  ],
  three: [
    q("5.3 g of sodium carbonate reacts with 6.0 g of acetic acid to give 2.2 g of carbon dioxide, 0.9 g of water and 8.2 g of sodium acetate. Show that this agrees with the law of conservation of mass. State the law.", "Mass of reactants = 5.3 + 6.0 = 11.3 g\nMass of products = 2.2 + 0.9 + 8.2 = 11.3 g\nThe two are equal.\nLaw: mass can neither be created nor destroyed in a chemical reaction.", "1 Reactants 11.3 g | 1 Products 11.3 g | 1 Statement of the law"),
    q("Explain how sodium (2, 8, 1) and chlorine (2, 8, 7) combine. Name the type of bond and write the formula.", "Sodium loses its one outermost electron and becomes Na⁺ (2, 8).\nChlorine gains this electron and becomes Cl⁻ (2, 8, 8).\nThe opposite charges attract each other and form an ionic bond. The formula is NaCl.", "1 Sodium loses one electron | 1 Chlorine gains one electron | 1 Ionic bond, NaCl"),
    q("Give three differences between ionic and covalent compounds.", "Ionic compounds are formed by transfer of electrons; covalent compounds by sharing.\nIonic compounds usually have high melting and boiling points; covalent compounds usually have low ones.\nIonic compounds conduct electricity when molten or dissolved in water; covalent compounds generally do not.", "1 First difference | 1 Second difference | 1 Third difference"),
    q("A particle has 11 protons, 12 neutrons and 10 electrons.\n(i) Find its atomic number and mass number.\n(ii) Is it neutral, a cation or an anion? Why?\n(iii) Write its electronic configuration and its symbol with charge.", "(i) Atomic number 11, mass number 23\n(ii) A cation, because it has one more proton than electrons.\n(iii) 2, 8; Na⁺", "1 11 and 23 | 1 Cation with reason | 1 2, 8 and Na⁺"),
    q("Find the molecular or formula unit mass of (i) phosphoric acid, H₃PO₄, (ii) sodium hydrogencarbonate, NaHCO₃, (iii) carbon dioxide, CO₂. (H = 1, C = 12, O = 16, Na = 23, P = 31)", "(i) 3 + 31 + 64 = 98 u\n(ii) 23 + 1 + 12 + 48 = 84 u\n(iii) 12 + 32 = 44 u", "1 98 u | 1 84 u | 1 44 u"),
  ],
  five: [
    q("(i) Why do atoms combine with each other?\n(ii) Describe with electron counts how a molecule of water is formed from hydrogen (1) and oxygen (2, 6).\n(iii) How many shared pairs are there in H₂, O₂ and N₂?", "(i) Atoms combine to get a stable outermost shell: 8 electrons, or 2 for hydrogen.\n(ii) Oxygen has 6 outermost electrons and needs 2 more. Each hydrogen atom has 1 electron and needs 1 more.\nOxygen shares one pair of electrons with each of two hydrogen atoms, which makes two single covalent bonds. Oxygen now has 8 and each hydrogen has 2.\n(iii) H₂ has 1, O₂ has 2 and N₂ has 3 shared pairs.", "1 To get a stable outermost shell | 1 Electrons needed by O and H | 1½ Two shared pairs in water | 1½ 1, 2 and 3 pairs"),
    q("Element A has one electron in its third shell. Element B has six electrons in its second shell, which is its outermost.\n(i) Write their electronic configurations.\n(ii) What ion will each form?\n(iii) What type of bond forms between them, and what is the formula of the compound?\n(iv) Give two properties you would expect this compound to have.", "(i) A: 2, 8, 1; B: 2, 6\n(ii) A loses one electron to form A⁺; B gains two electrons to form B²⁻.\n(iii) Ionic bond; the formula is A₂B.\n(iv) It has a high melting point and conducts electricity when molten.", "1 Configurations | 1 A⁺ and B²⁻ | 1 Ionic bond, A₂B | 1 First property | 1 Second property"),
    q("(i) State the law of conservation of mass and the law of definite proportions.\n(ii) 3 g of carbon burns completely in 8 g of oxygen to give 11 g of carbon dioxide. What mass of carbon dioxide forms when 3 g of carbon is burnt in 50 g of oxygen? How much oxygen is left?\n(iii) Which law did you use to answer (ii)?", "(i) Mass can neither be created nor destroyed in a chemical reaction.\nA compound always contains the same elements in a fixed ratio by mass.\n(ii) 3 g of carbon still combines with only 8 g of oxygen, so 11 g of carbon dioxide forms.\nOxygen left = 50 − 8 = 42 g\n(iii) The law of definite proportions", "1 First law | 1 Second law | 1 11 g | 1 42 g left | 1 Law of definite proportions"),
    q("Write the formula of the compound formed by each pair and show how the charges balance: (i) Mg²⁺ and N³⁻, (ii) Al³⁺ and SO₄²⁻, (iii) NH₄⁺ and PO₄³⁻, (iv) Cu²⁺ and NO₃⁻. Then (v) say why brackets are used in some of these formulas.", "(i) Mg₃N₂: 3 × (2+) = 6+ and 2 × (3−) = 6−\n(ii) Al₂(SO₄)₃: 6+ and 6−\n(iii) (NH₄)₃PO₄: 3+ and 3−\n(iv) Cu(NO₃)₂: 2+ and 2−\n(v) Brackets show that the number outside applies to the whole group of atoms (polyatomic ion).", "1 Mg₃N₂ | 1 Al₂(SO₄)₃ | 1 (NH₄)₃PO₄ | 1 Cu(NO₃)₂ | 1 Reason for brackets"),
  ],
  cases: [
    caseStudy("Weighing a reaction", "Rina puts vinegar in a conical flask and baking soda in a balloon, and fixes the balloon on the mouth of the flask. The whole set-up has a mass of 150.0 g. She tips the baking soda into the vinegar. The mixture fizzes, the balloon fills with gas and the mass is still 150.0 g. She then lets the gas escape and weighs everything again, with the empty balloon. The mass is now 149.1 g.",
      ["Which gas fills the balloon?", "Carbon dioxide."],
      ["What mass of gas escaped?", "150.0 − 149.1 = 0.9 g"],
      ["Why did the mass not change while the balloon was in place? Name the law.", "Nothing could enter or leave, so all the substances formed stayed inside and the total mass was the same.\nThis is the law of conservation of mass.", "1 Closed system | 1 Law of conservation of mass"],
      ["A friend does the reaction in an open beaker and says that mass is destroyed. How would you correct your friend?", "Mass was not destroyed. The gas formed escaped into the air and was not weighed.\nIn a closed vessel the total mass stays the same.", "1 Gas escaped and was not weighed | 1 Total mass is unchanged in a closed vessel"]),
    caseStudy("Two white solids", "A student tests two white solids. Solid P melts at 801 °C and its solution in water makes a bulb glow. Solid Q melts at about 186 °C and dissolves in water, but its solution does not make the bulb glow.",
      ["Which solid is ionic?", "Solid P."],
      ["Which of the two could be common salt and which could be sugar?", "P is common salt and Q is sugar."],
      ["Why does the solution of P conduct electricity while that of Q does not?", "In water P breaks up into ions that are free to move and carry charge.\nQ dissolves as neutral molecules, so there are no ions to carry charge.", "1 Free ions in P | 1 Neutral molecules in Q"],
      ["Why is the melting point of P so much higher than that of Q?", "In P strong attraction between oppositely charged ions holds the solid together, and much energy is needed to overcome it.\nThe forces between the molecules of Q are much weaker.", "1 Strong attraction between ions | 1 Weak forces between molecules"]),
  ],
};
