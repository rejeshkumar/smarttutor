import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 1, Chemical Reactions and Equations. */
export const ch01: BankChapter = {
  match: /chemical reaction/i,
  mcq: [
    mcq("Which of these is a chemical change?", "Rusting of an iron gate", "Melting of ice", "Dissolving sugar in water", "Breaking of a glass", "Rust is a new substance, so rusting is a chemical change."),
    mcq("In the balanced equation Fe₂O₃ + xAl → Al₂O₃ + 2Fe, the value of x is", "2", "1", "3", "4", "There are 2 aluminium atoms on the right, so 2 are needed on the left."),
    mcq("A chemical equation is balanced to follow the law of", "conservation of mass", "constant proportions", "multiple proportions", "reflection", "Atoms are neither created nor destroyed, so mass is conserved."),
    mcq("The reaction CaO + H₂O → Ca(OH)₂ is", "a combination reaction that gives out heat", "a decomposition reaction that takes in heat", "a displacement reaction", "a double displacement reaction", "Two substances form one product and a lot of heat is released."),
    mcq("When lead nitrate powder is heated, the brown fumes seen are of", "nitrogen dioxide", "oxygen", "lead oxide", "nitrogen", "2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂; NO₂ is brown."),
    mcq("Silver chloride kept in sunlight turns grey because it", "decomposes to form silver", "combines with oxygen", "melts", "reacts with water vapour", "2AgCl → 2Ag + Cl₂ in sunlight, and the silver looks grey."),
    mcq("In the reaction CuO + H₂ → Cu + H₂O, the substance that is reduced is", "CuO", "H₂", "Cu", "H₂O", "Copper oxide loses oxygen, so it is reduced."),
    mcq("Iron nails are kept in copper sulphate solution. After some time the blue colour of the solution", "fades and the nails get a brown coating", "becomes deeper", "changes to red", "stays the same and a gas is given off", "Iron displaces copper: Fe + CuSO₄ → FeSO₄ + Cu."),
    mcq("Packets of chips are flushed with nitrogen to", "prevent the oil in them from being oxidised", "increase their weight", "make them crisp by heating", "add flavour", "Nitrogen keeps oxygen away and so slows down rancidity."),
    mcq("During the electrolysis of water, the ratio of the volumes of hydrogen and oxygen collected is", "2 : 1", "1 : 2", "1 : 1", "8 : 1", "2H₂O → 2H₂ + O₂ gives two volumes of hydrogen for one of oxygen."),
  ],
  ar: [
    ar("Respiration is an exothermic reaction.", "Energy is released when glucose combines with oxygen in our cells.", 0, "A reaction that releases energy is exothermic, and glucose gives out energy as it is oxidised."),
    ar("White silver bromide is stored in dark-coloured bottles.", "Silver bromide combines with nitrogen of the air in sunlight.", 2, "It is kept away from light because sunlight decomposes it into silver and bromine. It does not combine with nitrogen."),
  ],
  two: [
    q("Why should a magnesium ribbon be cleaned before it is burnt in air? Write the balanced equation for its burning.", "The ribbon has a layer of magnesium oxide or carbonate on it, which stops it from burning easily. Cleaning removes this layer.\n2Mg + O₂ → 2MgO", "1 Removes the layer of oxide | 1 Balanced equation"),
    q("Write balanced equations for: (i) hydrogen + chlorine → hydrogen chloride, (ii) sodium + water → sodium hydroxide + hydrogen.", "(i) H₂ + Cl₂ → 2HCl\n(ii) 2Na + 2H₂O → 2NaOH + H₂", "1 First equation | 1 Second equation"),
    q("What is a precipitation reaction? Give one example with its equation.", "A reaction in which an insoluble solid (precipitate) is formed.\nNa₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl; barium sulphate is a white precipitate.", "1 Meaning | 1 Example with equation"),
    q("Why are decomposition reactions called the opposite of combination reactions? Give one equation for each.", "In decomposition one substance breaks into two or more, while in combination two or more substances form one.\nDecomposition: CaCO₃ → CaO + CO₂; combination: C + O₂ → CO₂", "1 Difference | 1 Two equations"),
  ],
  three: [
    q("Name the type of each reaction and balance it:\n(i) Zn + AgNO₃ → Zn(NO₃)₂ + Ag\n(ii) KBr + BaI₂ → KI + BaBr₂\n(iii) FeSO₄ → Fe₂O₃ + SO₂ + SO₃", "(i) Displacement: Zn + 2AgNO₃ → Zn(NO₃)₂ + 2Ag\n(ii) Double displacement: 2KBr + BaI₂ → 2KI + BaBr₂\n(iii) Thermal decomposition: 2FeSO₄ → Fe₂O₃ + SO₂ + SO₃", "1 Part (i): type and equation | 1 Part (ii): type and equation | 1 Part (iii): type and equation"),
    q("What is rancidity? Write two ways to prevent it.", "Rancidity is the change in smell and taste of food when its fats and oils are oxidised.\nIt can be slowed by adding antioxidants, keeping food in airtight containers, flushing packets with nitrogen or refrigeration (any two).", "1 Meaning | 2 Any two ways"),
    q("A shiny brown element X, when heated in air, becomes black in colour.\n(i) Name X and the black compound.\n(ii) Write the balanced equation.\n(iii) What happens when hydrogen gas is passed over the hot black compound?", "(i) X is copper and the black compound is copper(II) oxide.\n(ii) 2Cu + O₂ → 2CuO\n(iii) It turns brown again, as copper oxide is reduced to copper: CuO + H₂ → Cu + H₂O", "1 Copper and copper oxide | 1 Balanced equation | 1 Reduced to brown copper"),
    q("What is a redox reaction? In the reaction MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂, name the substance oxidised and the substance reduced.", "A redox reaction is one in which oxidation and reduction take place together.\nHCl is oxidised to Cl₂ (it loses hydrogen).\nMnO₂ is reduced to MnCl₂ (it loses oxygen).", "1 Meaning | 1 HCl oxidised | 1 MnO₂ reduced"),
    q("Write three observations that tell you that a chemical reaction has taken place. Give one example of any one of them.", "Change in state, change in colour, evolution of a gas, and change in temperature (any three).\nExample: when zinc is added to dilute sulphuric acid, bubbles of hydrogen gas are given off.", "2 Three observations | 1 Example"),
  ],
  five: [
    q("(i) What is a decomposition reaction?\n(ii) Give one equation each for decomposition by heat, by light and by electricity.\n(iii) Are these reactions exothermic or endothermic? Give a reason.", "(i) A reaction in which a single substance breaks down into two or more simpler substances.\n(ii) Heat: CaCO₃ → CaO + CO₂\nLight: 2AgCl → 2Ag + Cl₂\nElectricity: 2H₂O → 2H₂ + O₂\n(iii) Endothermic, because energy as heat, light or electricity must be supplied to break the substance.", "1 Meaning | 1 By heat | 1 By light | 1 By electricity | 1 Endothermic, with reason"),
    q("A student adds a few drops of barium chloride solution to sodium sulphate solution, and in another test tube adds zinc pieces to copper sulphate solution.\n(i) Write what is seen in each.\n(ii) Write the balanced equations.\n(iii) Name the type of each reaction.", "(i) First: a white precipitate forms. Second: the blue colour fades and reddish-brown copper settles on the zinc.\n(ii) Na₂SO₄ + BaCl₂ → BaSO₄ + 2NaCl\nZn + CuSO₄ → ZnSO₄ + Cu\n(iii) Double displacement (precipitation) and displacement", "1½ Observations | 1 First equation | 1 Second equation | 1½ Types of reaction"),
    q("(i) What is corrosion? Give one example other than rusting.\n(ii) Name the two conditions needed for iron to rust.\n(iii) Write two ways to prevent rusting.", "(i) Corrosion is the slow eating away of a metal by substances around it such as air, moisture or acids. Example: a green coating on copper or a black coating on silver.\n(ii) Oxygen (air) and water (moisture)\n(iii) Painting, oiling or greasing, galvanising, or making alloys such as stainless steel (any two)", "1 Meaning | 1 Example | 1 Two conditions | 2 Two ways"),
    q("Balance these equations and state the type of each:\n(i) BaCl₂ + Al₂(SO₄)₃ → BaSO₄ + AlCl₃\n(ii) Al + CuCl₂ → AlCl₃ + Cu\n(iii) NH₃ + HCl → NH₄Cl\n(iv) Pb(NO₃)₂ → PbO + NO₂ + O₂\n(v) CH₄ + O₂ → CO₂ + H₂O", "(i) 3BaCl₂ + Al₂(SO₄)₃ → 3BaSO₄ + 2AlCl₃, double displacement\n(ii) 2Al + 3CuCl₂ → 2AlCl₃ + 3Cu, displacement\n(iii) NH₃ + HCl → NH₄Cl, combination\n(iv) 2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂, decomposition\n(v) CH₄ + 2O₂ → CO₂ + 2H₂O, oxidation (combustion)", "1 Part (i) | 1 Part (ii) | 1 Part (iii) | 1 Part (iv) | 1 Part (v)"),
  ],
  cases: [
    caseStudy("White-washing the house", "Before a festival, Ravi's father mixes quick lime with water in a bucket to white-wash the walls. The bucket becomes very hot. Two or three days after white-washing, the walls get a shiny look.",
      ["Give the chemical name of quick lime.", "Calcium oxide (CaO)"],
      ["Is the reaction in the bucket exothermic or endothermic?", "Exothermic"],
      ["Write the balanced equation of the reaction in the bucket and name its type.", "CaO + H₂O → Ca(OH)₂\nIt is a combination reaction.", "1 Equation | 1 Combination"],
      ["Why do the walls become shiny after two or three days? Write the equation.", "Calcium hydroxide reacts slowly with carbon dioxide of the air to form a thin shiny layer of calcium carbonate.\nCa(OH)₂ + CO₂ → CaCO₃ + H₂O", "1 Layer of calcium carbonate | 1 Equation"]),
    caseStudy("Heating green crystals", "In the laboratory, Sara heats about 2 g of green crystals of ferrous sulphate in a dry boiling tube. The colour of the crystals changes, and a gas with the smell of burning sulphur comes out.",
      ["What is seen on the cooler part of the tube at first?", "Drops of water, because the crystals lose their water of crystallisation."],
      ["What is the colour of the solid left at the end?", "Reddish-brown (ferric oxide)"],
      ["Write the balanced equation for the decomposition of ferrous sulphate and name the gases formed.", "2FeSO₄ → Fe₂O₃ + SO₂ + SO₃\nThe gases are sulphur dioxide and sulphur trioxide.", "1 Equation | 1 Two gases"],
      ["How should Sara smell the gas safely, and why should she not point the mouth of the tube towards anyone?", "She should waft the gas gently towards her nose with her hand.\nThe hot gases or contents may suddenly come out and hurt someone.", "1 Wafts the gas | 1 Reason"]),
  ],
};
