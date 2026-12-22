import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 2, Acids, Bases and Salts. */
export const ch02: BankChapter = {
  match: /acids?,? bases?/i,
  mcq: [
    mcq("A solution turns red litmus blue. Its pH is likely to be", "10", "1", "4", "5", "Red litmus turns blue in a base, and bases have a pH above 7."),
    mcq("The gas given off when zinc reacts with dilute sulphuric acid", "burns with a pop sound", "turns lime water milky", "relights a glowing splinter", "has a brown colour", "The gas is hydrogen, which burns with a pop sound."),
    mcq("The acid present in tamarind is", "tartaric acid", "citric acid", "lactic acid", "methanoic acid", "Tamarind contains tartaric acid."),
    mcq("The chemical formula of baking soda is", "NaHCO₃", "Na₂CO₃", "Na₂CO₃·10H₂O", "NaOH", "Baking soda is sodium hydrogencarbonate."),
    mcq("Which of these is used to treat indigestion caused by too much acid?", "Milk of magnesia", "Vinegar", "Lemon juice", "Common salt", "Milk of magnesia is a mild base that neutralises the extra acid."),
    mcq("Tooth decay starts when the pH of the mouth falls below", "5.5", "7", "8.5", "10", "Below pH 5.5 the acid corrodes the tooth enamel."),
    mcq("The number of water molecules in one formula unit of washing soda is", "10", "5", "2", "7", "Washing soda is Na₂CO₃·10H₂O."),
    mcq("Dry hydrogen chloride gas does not change the colour of dry blue litmus paper because", "it forms H⁺ ions only in the presence of water", "it is a base", "it is a neutral gas", "litmus works only in sunlight", "Acids give H⁺ (H₃O⁺) ions only in water."),
    mcq("When an electric current is passed through brine, the gas given off at the anode is", "chlorine", "hydrogen", "oxygen", "hydrogen chloride", "In the chlor-alkali process chlorine forms at the anode and hydrogen at the cathode."),
    mcq("An aqueous solution of ammonium chloride is acidic because it is a salt of", "a strong acid and a weak base", "a weak acid and a strong base", "a strong acid and a strong base", "a weak acid and a weak base", "HCl is a strong acid and NH₄OH a weak base."),
  ],
  ar: [
    ar("Acid should be added slowly to water with constant stirring, not water to acid.", "Dissolving an acid in water is a highly exothermic process.", 0, "If water is added to a concentrated acid, the heat produced may make the mixture splash out and cause burns."),
    ar("Plaster of Paris is stored in moisture-proof containers.", "The chemical formula of gypsum is CaSO₄·2H₂O.", 1, "Both are true. It must be kept dry because it reacts with moisture and sets into a hard mass, which the formula alone does not explain."),
  ],
  two: [
    q("Why do solutions of acids conduct electricity but solutions of glucose and alcohol do not?", "Acids give H⁺ and other ions in water, and these ions carry the current.\nGlucose and alcohol do not form ions in water.", "1 Ions in acids | 1 No ions in glucose and alcohol"),
    q("A milkman adds a little baking soda to fresh milk. (i) Why does he do so? (ii) Why does this milk take longer to set as curd?", "(i) To make the milk slightly alkaline so that it does not turn sour quickly.\n(ii) The lactic acid formed is first neutralised by the base, so more of it is needed to set the milk.", "1 Does not sour quickly | 1 Acid is neutralised first"),
    q("Solution A has pH 6 and solution B has pH 8. Which one has more hydrogen ions? Which one is basic?", "A has the higher concentration of hydrogen ions, as its pH is lower.\nB is basic, as its pH is more than 7.", "1 A | 1 B"),
    q("What happens when Plaster of Paris is mixed with water? Write the equation.", "It sets into a hard solid mass of gypsum.\nCaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O", "1 Sets into gypsum | 1 Equation"),
  ],
  three: [
    q("Compound P, a metal compound, reacts with dilute hydrochloric acid with brisk effervescence. The gas given off puts out a burning candle. One of the compounds formed is calcium chloride.\n(i) Name P and the gas.\n(ii) Write the balanced equation.", "(i) P is calcium carbonate and the gas is carbon dioxide.\n(ii) CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O", "1 Calcium carbonate | 1 Carbon dioxide | 1 Balanced equation"),
    q("How is bleaching powder made? Write the equation and two of its uses.", "By the action of chlorine on dry slaked lime.\nCa(OH)₂ + Cl₂ → CaOCl₂ + H₂O\nUses: bleaching cotton and paper pulp, disinfecting drinking water, as an oxidising agent (any two)", "½ Method | 1 Equation | 1½ Two uses"),
    q("What is water of crystallisation? What is seen when blue copper sulphate crystals are heated, and when water is then added to the cold solid?", "The fixed number of water molecules present in one formula unit of a salt.\nOn heating, the blue crystals lose water and become white.\nOn adding water, the solid turns blue again.", "1 Meaning | 1 Turns white | 1 Turns blue again"),
    q("Give a reason for each:\n(i) Curd should not be kept in copper or brass vessels.\n(ii) Farmers add slaked lime to some soils.\n(iii) A bee sting is treated with baking soda.", "(i) The acid in curd reacts with the metal to form poisonous compounds.\n(ii) To neutralise the acid when the soil is too acidic.\n(iii) The sting injects methanoic acid, which the mild base neutralises.", "1 Part (i) | 1 Part (ii) | 1 Part (iii)"),
    q("Describe an activity to show that metal carbonates give carbon dioxide with acids. Write the equation for sodium carbonate and dilute hydrochloric acid.", "Take sodium carbonate in a test tube and add dilute HCl. Pass the gas given off through lime water.\nThe lime water turns milky, which shows that the gas is carbon dioxide.\nNa₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂", "1 Method | 1 Lime water turns milky | 1 Balanced equation"),
  ],
  five: [
    q("(i) What is the chlor-alkali process? Write its equation.\n(ii) Where is each gas formed?\n(iii) Write one use of each of its three products.", "(i) When electricity is passed through a concentrated solution of sodium chloride (brine), it decomposes to form sodium hydroxide.\n2NaCl + 2H₂O → 2NaOH + Cl₂ + H₂\n(ii) Chlorine at the anode and hydrogen at the cathode\n(iii) NaOH: making soaps and paper. Cl₂: treating water, making PVC. H₂: as a fuel, making ammonia (any one for each)", "1 Process | 1 Equation | 1 Chlorine at the anode, hydrogen at the cathode | 2 Three uses"),
    q("(i) What is the pH scale?\n(ii) Five solutions A, B, C, D and E have pH 4, 1, 11, 7 and 9. Which one is neutral, strongly alkaline, strongly acidic, weakly acidic and weakly alkaline?\n(iii) Arrange the solutions in increasing order of hydrogen ion concentration.", "(i) A scale from 0 to 14 that tells how acidic or basic a solution is.\n(ii) Neutral: D; strongly alkaline: C; strongly acidic: B; weakly acidic: A; weakly alkaline: E\n(iii) C (11) < E (9) < D (7) < A (4) < B (1)", "1 Meaning | 2½ All five solutions, half mark each | 1½ Correct order"),
    q("Give the chemical name and formula of baking soda. How is it made from common salt? Write what happens when it is heated, and two of its uses.", "Sodium hydrogencarbonate, NaHCO₃\nNaCl + H₂O + CO₂ + NH₃ → NH₄Cl + NaHCO₃\nOn heating: 2NaHCO₃ → Na₂CO₃ + H₂O + CO₂\nUses: in baking powder, as an antacid, in soda-acid fire extinguishers (any two)", "1 Name and formula | 1 Preparation | 1 Action of heat | 2 Two uses"),
    q("(i) What is a neutralisation reaction? Give one equation.\n(ii) Metal oxides are called basic oxides. Give a reason with an equation.\n(iii) What do all acids have in common? What do all bases that dissolve in water have in common?", "(i) A reaction of an acid with a base to give a salt and water: NaOH + HCl → NaCl + H₂O\n(ii) They react with acids to give salt and water, as bases do: CuO + 2HCl → CuCl₂ + H₂O\n(iii) Acids give H⁺ (H₃O⁺) ions in water. Such bases give OH⁻ ions in water.", "1 Meaning | 1 Equation | 1 Reason with equation | 1 H⁺ ions | 1 OH⁻ ions"),
  ],
  cases: [
    caseStudy("Testing with indicators", "Neha has four unlabelled liquids: lemon juice, soap solution, distilled water and dilute sodium hydroxide. She tests a little of each with litmus and with a universal indicator, which shows different colours at different pH values.",
      ["Which of the four liquids will turn blue litmus red?", "Lemon juice"],
      ["Which liquid will not change the colour of either litmus paper?", "Distilled water"],
      ["Arrange the four liquids in increasing order of pH.", "Lemon juice, distilled water, soap solution, sodium hydroxide solution", "1 Lemon juice lowest and water second | 1 Soap solution below sodium hydroxide"],
      ["Neha mixes equal amounts of dilute sodium hydroxide coloured pink by phenolphthalein and an equally strong hydrochloric acid. What will she see? Why?", "The pink colour disappears.\nThe acid neutralises the base, and phenolphthalein is colourless in a solution that is not basic.", "1 Colour disappears | 1 Reason"]),
    caseStudy("A broken bone", "Aman broke his arm. The doctor set the bone and covered the arm with a white powder mixed with water. In a short time the mixture became a hard cast that held the bone in place.",
      ["Name the white powder used by the doctor.", "Plaster of Paris"],
      ["Write the chemical formula of this powder.", "CaSO₄·½H₂O"],
      ["From which substance is this powder made, and how?", "It is made from gypsum.\nGypsum is heated at 373 K, when it loses water: CaSO₄·2H₂O → CaSO₄·½H₂O + 1½H₂O", "1 Gypsum | 1 Heating at 373 K"],
      ["Write two other uses of this powder.", "Making toys and decorative materials, and making surfaces such as walls smooth (or any other correct use)", "1 First use | 1 Second use"]),
  ],
};
