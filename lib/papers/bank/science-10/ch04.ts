import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 4, Carbon and its Compounds. */
export const ch04: BankChapter = {
  match: /carbon/i,
  mcq: [
    mcq("The number of covalent bonds in a molecule of ethane, C₂H₆, is", "7", "6", "8", "5", "Six C–H bonds and one C–C bond make 7."),
    mcq("The functional group in ethanoic acid is", "carboxylic acid", "alcohol", "aldehyde", "ketone", "Ethanoic acid, CH₃COOH, has the –COOH group."),
    mcq("The general formula of alkynes is", "CₙH₂ₙ₋₂", "CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₊₁", "Alkynes have a triple bond. For example, ethyne is C₂H₂."),
    mcq("Two successive members of a homologous series differ by", "a –CH₂– unit", "a –CH₃ unit", "one carbon atom only", "two hydrogen atoms only", "The difference is –CH₂–, or 14 u."),
    mcq("The bond in a molecule of nitrogen is", "a triple covalent bond", "a single covalent bond", "a double covalent bond", "an ionic bond", "Each nitrogen atom shares three electrons."),
    mcq("Vegetable oils are changed into vanaspati ghee by adding", "hydrogen in the presence of nickel", "oxygen in the presence of copper", "chlorine in sunlight", "water in the presence of an acid", "This is hydrogenation, an addition reaction."),
    mcq("The allotrope of carbon that is a good conductor of electricity is", "graphite", "diamond", "coal", "charcoal", "In graphite each carbon atom is bonded to three others, which leaves one free electron."),
    mcq("When ethanol reacts with sodium, the gas given off is", "hydrogen", "oxygen", "carbon dioxide", "methane", "2Na + 2C₂H₅OH → 2C₂H₅ONa + H₂"),
    mcq("A 5–8% solution of ethanoic acid in water is called", "vinegar", "tincture", "rectified spirit", "brine", "Vinegar is used to preserve pickles."),
    mcq("The name of the compound CH₃–CH₂–CHO is", "propanal", "propanol", "propanone", "ethanal", "It has three carbon atoms and the aldehyde group –CHO."),
  ],
  ar: [
    ar("Covalent compounds are generally poor conductors of electricity.", "Covalent compounds do not have free ions or free electrons.", 0, "With no charged particles free to move, a current cannot flow."),
    ar("Carbon forms a very large number of compounds.", "Carbon forms C⁴⁺ ions easily.", 2, "Carbon forms many compounds because of catenation and its valency of four. It shares electrons and does not form C⁴⁺ ions easily."),
  ],
  two: [
    q("Why does carbon form covalent bonds and not ionic bonds?", "To form C⁴⁺ it would have to lose four electrons, which needs a very large amount of energy.\nTo form C⁴⁻, its nucleus with 6 protons would have to hold 10 electrons. So it shares electrons.", "1 Cannot easily lose four electrons | 1 Cannot easily gain four electrons, so shares"),
    q("Draw or write the structural formulae of the two isomers of butane, C₄H₁₀.", "n-butane: CH₃–CH₂–CH₂–CH₃\nIsobutane (2-methylpropane): CH₃–CH(CH₃)–CH₃", "1 Straight chain | 1 Branched chain"),
    q("What is a saturated hydrocarbon? Name one saturated and one unsaturated hydrocarbon with two carbon atoms.", "A hydrocarbon in which all the bonds between carbon atoms are single bonds.\nSaturated: ethane; unsaturated: ethene (or ethyne)", "1 Meaning | 1 Two examples"),
    q("Why is a mixture of ethyne and oxygen burnt for welding, and not a mixture of ethyne and air?", "With pure oxygen ethyne burns completely and gives a very hot flame.\nIn air there is not enough oxygen, so it burns incompletely with a sooty flame that is not hot enough.", "1 Complete combustion, hot flame | 1 Incomplete combustion in air"),
  ],
  three: [
    q("What is an esterification reaction? Write its equation with ethanol and ethanoic acid, and one use of esters.", "The reaction of a carboxylic acid with an alcohol, in the presence of an acid, to form a sweet-smelling ester.\nCH₃COOH + C₂H₅OH → CH₃COOC₂H₅ + H₂O\nEsters are used in perfumes and as flavouring agents.", "1 Meaning | 1 Equation | 1 Use"),
    q("Explain how soap removes oily dirt from clothes.", "A soap molecule has an ionic head that is attracted to water and a long hydrocarbon tail that is attracted to oil.\nThe tails stick into the oily dirt and the heads stay in the water, so a micelle forms around the dirt.\nOn scrubbing and rinsing, the micelles with the dirt are washed away.", "1 Two ends of a soap molecule | 1 Micelle around the dirt | 1 Washed away with water"),
    q("What is a homologous series? Write two of its characteristics, and the formula of the third member of the alkane series.", "A series of compounds with the same functional group and general formula, in which successive members differ by –CH₂–.\nMembers have similar chemical properties, and their physical properties change gradually (or any other two).\nThird alkane: propane, C₃H₈", "1 Meaning | 1 Two characteristics | 1 C₃H₈"),
    q("Differentiate between ethanol and ethanoic acid by a chemical test. Write the equation of the reaction that takes place.", "Add sodium hydrogencarbonate to each.\nEthanoic acid gives brisk effervescence of carbon dioxide. Ethanol does not react.\nCH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂", "1 Test | 1 Observation | 1 Equation"),
    q("Describe the bonding in methane and in oxygen (O₂). How many electrons does each atom share? (Atomic numbers: H = 1, C = 6, O = 8)", "In methane the carbon atom shares one electron with each of four hydrogen atoms, which forms four single covalent bonds.\nIn O₂ each oxygen atom shares two electrons, which forms a double bond.\nEach atom gets a filled outermost shell.", "1 Four single bonds in methane | 1 Double bond in oxygen | 1 Filled outermost shells"),
  ],
  five: [
    q("An organic compound A with the formula C₂H₆O is heated with alkaline potassium permanganate to give compound B, C₂H₄O₂. When A is heated with concentrated sulphuric acid at 443 K it gives a gas C.\n(i) Name A, B and C.\n(ii) Write the equations of both reactions.\n(iii) What is the role of concentrated sulphuric acid?", "(i) A is ethanol, B is ethanoic acid and C is ethene.\n(ii) C₂H₅OH → CH₃COOH (alkaline KMnO₄, heat)\nC₂H₅OH → CH₂=CH₂ + H₂O (conc. H₂SO₄, 443 K)\n(iii) It is a dehydrating agent: it removes water from ethanol.", "1½ A, B and C | 1 First equation | 1 Second equation | 1½ Dehydrating agent, with meaning"),
    q("(i) Why does carbon form so many compounds? Explain two reasons.\n(ii) Write the names and structural formulae of the first member of alkenes and of alkynes.\n(iii) What is an addition reaction?", "(i) Catenation: carbon atoms join with one another to form long chains, branches and rings.\nTetravalency: carbon has a valency of four, so it can bond with four other atoms.\n(ii) Ethene, CH₂=CH₂; ethyne, CH≡CH\n(iii) A reaction in which an unsaturated hydrocarbon adds atoms such as hydrogen across its double or triple bond to form a saturated one.", "1 Catenation | 1 Tetravalency | 1 Ethene | 1 Ethyne | 1 Addition reaction"),
    q("(i) What are soaps and detergents chemically?\n(ii) Why does soap form scum in hard water while a detergent does not?\n(iii) Describe a test to find out whether a sample of water is hard.", "(i) Soaps are sodium or potassium salts of long-chain carboxylic acids. Detergents are generally sodium salts of sulphonic acids or ammonium salts with chloride or bromide ions.\n(ii) Soap reacts with the calcium and magnesium salts in hard water to form insoluble scum. The charged ends of detergents do not form insoluble substances with these ions.\n(iii) Shake the water with a few drops of soap solution. If scum forms and there is little foam, the water is hard.", "1 Soaps | 1 Detergents | 1 Scum with calcium and magnesium salts | 1 Detergents form no insoluble substance | 1 Test"),
    q("(i) Write three physical or chemical properties of ethanoic acid.\n(ii) Write equations for its reactions with sodium hydroxide and with sodium carbonate.\n(iii) Why is pure ethanoic acid called glacial acetic acid?", "(i) It has a sour taste and a sharp smell, is a weak acid, and dissolves in water (or any other three).\n(ii) CH₃COOH + NaOH → CH₃COONa + H₂O\n2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂\n(iii) It melts at 290 K, so it often freezes to an ice-like solid in cold weather.", "1½ Three properties | 1 First equation | 1½ Second equation | 1 Freezes in cold weather"),
  ],
  cases: [
    caseStudy("Flames in the kitchen", "Meena sees that the gas stove in her kitchen usually burns with a clean blue flame. One day the flame was yellow and the bottom of the cooking pot became black. The mechanic cleaned the air holes of the burner and the flame became blue again.",
      ["What was the black substance on the pot?", "Carbon (soot)"],
      ["Which kind of hydrocarbon usually burns with a clean blue flame when there is enough air?", "A saturated hydrocarbon"],
      ["Why did the flame turn yellow?", "The air holes were blocked, so not enough oxygen reached the gas.\nThe fuel burnt incompletely and gave glowing carbon particles.", "1 Less oxygen | 1 Incomplete combustion"],
      ["Write the balanced equation for the complete combustion of methane. Why is a blocked burner also a waste of fuel?", "CH₄ + 2O₂ → CO₂ + 2H₂O + heat and light\nIncomplete combustion gives less heat from the same amount of fuel.", "1 Equation | 1 Less heat"]),
    caseStudy("The hand sanitiser", "During an epidemic, a school makes hand sanitiser with ethanol. The chemistry teacher tells the students that ethanol made for industry is mixed with poisonous methanol and dyed blue so that nobody drinks it.",
      ["Write the molecular formula of ethanol.", "C₂H₅OH (C₂H₆O)"],
      ["Name the functional group in ethanol.", "Alcohol (–OH)"],
      ["What is ethanol mixed with methanol called? Why is methanol dangerous to drink?", "Denatured alcohol\nMethanol is changed in the liver into methanal, which harms the cells and can cause blindness or death.", "1 Denatured alcohol | 1 Harm"],
      ["Write one other use of ethanol, and the equation for its burning in air.", "It is a good solvent, used in medicines such as tincture iodine and cough syrups (or as a fuel).\nC₂H₅OH + 3O₂ → 2CO₂ + 3H₂O", "1 Use | 1 Balanced equation"]),
  ],
};
