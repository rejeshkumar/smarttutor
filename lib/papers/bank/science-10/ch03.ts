import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 3, Metals and Non-metals. */
export const ch03: BankChapter = {
  match: /metals? and non/i,
  mcq: [
    mcq("The metal that is liquid at room temperature is", "mercury", "sodium", "aluminium", "lead", "Mercury is the only common metal that is liquid at room temperature."),
    mcq("The non-metal that is lustrous is", "iodine", "sulphur", "phosphorus", "oxygen", "Iodine crystals have a shine though iodine is a non-metal."),
    mcq("Which metal is stored in kerosene?", "Sodium", "Iron", "Copper", "Zinc", "Sodium reacts so strongly with air and water that it may catch fire."),
    mcq("An oxide that reacts with both acids and bases is", "Al₂O₃", "Na₂O", "CO₂", "CaO", "Aluminium oxide is amphoteric."),
    mcq("Which of these metals does not react with dilute hydrochloric acid?", "Copper", "Zinc", "Iron", "Magnesium", "Copper is below hydrogen in the reactivity series."),
    mcq("Galvanisation is coating iron with a thin layer of", "zinc", "tin", "copper", "chromium", "Zinc protects the iron from rusting even if the coating is broken."),
    mcq("Ionic compounds conduct electricity", "when molten or dissolved in water", "in the solid state only", "in no state", "only when mixed with a metal", "In the molten state and in solution the ions are free to move."),
    mcq("Zinc blende (ZnS) is changed into zinc oxide by", "roasting", "calcination", "electrolysis", "galvanising", "Sulphide ores are heated strongly in excess air. This is roasting."),
    mcq("In the electrolytic refining of copper, the anode is made of", "impure copper", "pure copper", "graphite", "platinum", "Copper from the impure anode dissolves and pure copper deposits on the cathode."),
    mcq("An alloy of copper and tin is", "bronze", "brass", "solder", "stainless steel", "Bronze is copper with tin. Brass is copper with zinc."),
  ],
  ar: [
    ar("Aluminium articles do not corrode easily though aluminium is a reactive metal.", "A thin protective layer of aluminium oxide forms on the surface of aluminium.", 0, "The oxide layer keeps air and moisture away from the metal below."),
    ar("Ionic compounds have high melting points.", "Ions in an ionic compound are held together by weak forces.", 2, "They have high melting points because the attraction between the oppositely charged ions is strong."),
  ],
  two: [
    q("Explain how sodium chloride is formed from its atoms by the transfer of electrons. (Atomic numbers: Na = 11, Cl = 17)", "Na (2, 8, 1) loses one electron to form Na⁺ (2, 8).\nCl (2, 8, 7) gains it to form Cl⁻ (2, 8, 8). The two ions attract each other to form NaCl.", "1 Na⁺ formed by losing an electron | 1 Cl⁻ formed by gaining an electron"),
    q("Differentiate between a mineral and an ore.", "A mineral is an element or compound that occurs naturally in the Earth's crust.\nAn ore is a mineral that has a high percentage of a metal and from which the metal can be extracted profitably.", "1 Mineral | 1 Ore"),
    q("Tarnished copper vessels are cleaned with lemon or tamarind juice. Explain why this works.", "Copper vessels get a coating of basic copper carbonate.\nThe acid in lemon or tamarind reacts with this coating and dissolves it.", "1 Basic coating | 1 Acid dissolves it"),
    q("What happens when a strip of zinc is placed in (i) iron(II) sulphate solution, (ii) magnesium sulphate solution? Give a reason.", "(i) Zinc displaces iron, as it is more reactive: Zn + FeSO₄ → ZnSO₄ + Fe.\n(ii) No reaction, as magnesium is more reactive than zinc.", "1 Iron displaced | 1 No reaction, with reason"),
  ],
  three: [
    q("What is the thermite reaction? Write its equation and one use.", "The reaction of iron(III) oxide with aluminium powder, which gives out a very large amount of heat.\nFe₂O₃ + 2Al → 2Fe + Al₂O₃ + heat\nIt is used to join railway tracks or cracked machine parts, as the iron formed is molten.", "1 Meaning | 1 Equation | 1 Use"),
    q("Write the balanced equation, if a reaction takes place, for:\n(i) hot aluminium with steam\n(ii) iron with steam\n(iii) copper with dilute sulphuric acid", "(i) 2Al + 3H₂O → Al₂O₃ + 3H₂\n(ii) 3Fe + 4H₂O → Fe₃O₄ + 4H₂\n(iii) No reaction, as copper is less reactive than hydrogen", "1 Part (i) | 1 Part (ii) | 1 No reaction"),
    q("Differentiate between roasting and calcination. Give one equation for each.", "Roasting is heating a sulphide ore strongly in excess air: 2ZnS + 3O₂ → 2ZnO + 2SO₂\nCalcination is heating a carbonate ore strongly in limited air: ZnCO₃ → ZnO + CO₂", "1 Difference | 1 Equation for roasting | 1 Equation for calcination"),
    q("State three properties of ionic compounds and give the reason for any one.", "They are solid and hard but brittle; have high melting and boiling points; mostly dissolve in water but not in kerosene or petrol; conduct electricity when molten or in solution (any three).\nReason, for example: the strong attraction between the ions needs a lot of energy to break, so melting points are high.", "1½ Three properties | 1½ Reason for one"),
    q("Four metals A, B, C and D were added one by one to solutions of iron(II) sulphate, copper(II) sulphate, zinc sulphate and silver nitrate. A displaced copper and silver only. B displaced iron, copper and silver. C displaced silver only. D displaced none of them.\nArrange the metals in decreasing order of reactivity, with reasons. What would you see if B is added to copper(II) sulphate solution?", "B is the most reactive, as it displaces iron, copper and silver. A comes next, then C.\nD displaces none of them, so it is the least reactive: B > A > C > D.\nThe blue colour of the solution fades and reddish-brown copper is deposited on B.", "1 Reasons | 1 B > A > C > D | 1 Blue colour fades, copper deposited"),
  ],
  five: [
    q("(i) How are metals low in the reactivity series extracted? Explain with mercury from cinnabar.\n(ii) How are metals at the top of the series extracted? Explain with sodium from molten sodium chloride.", "(i) Their ores can be reduced by heating alone.\n2HgS + 3O₂ → 2HgO + 2SO₂ and 2HgO → 2Hg + O₂\n(ii) By electrolysis of the molten chloride, as carbon cannot reduce compounds of such reactive metals.\nCathode: Na⁺ + e⁻ → Na\nAnode: 2Cl⁻ → Cl₂ + 2e⁻", "1 Reduced by heating alone | 1 Equations for mercury | 1 Electrolysis, with reason | 1 Reaction at the cathode | 1 Reaction at the anode"),
    q("Describe the electrolytic refining of copper: the anode, the cathode, the electrolyte, what happens on passing the current and what anode mud is.", "Anode: a thick block of impure copper. Cathode: a thin strip of pure copper.\nElectrolyte: acidified copper sulphate solution\nOn passing the current, copper from the anode dissolves and an equal amount of pure copper from the solution deposits on the cathode.\nInsoluble impurities settle below the anode as anode mud.", "1 Anode and cathode | 1 Electrolyte | 1 Copper dissolves from the anode | 1 Pure copper deposits on the cathode | 1 Anode mud"),
    q("(i) Show the formation of MgCl₂ by the transfer of electrons. (Atomic numbers: Mg = 12, Cl = 17)\n(ii) Name the ions present.\n(iii) Why does solid MgCl₂ not conduct electricity but its solution does?", "(i) Mg (2, 8, 2) loses 2 electrons: Mg → Mg²⁺ + 2e⁻\nEach of the two Cl atoms (2, 8, 7) gains one: Cl + e⁻ → Cl⁻\n(ii) Mg²⁺ and Cl⁻\n(iii) In the solid the ions are held in fixed positions. In solution they are free to move and carry the current.", "1 Mg loses 2 electrons | 1 Each Cl gains one | 1 Ions | 1 Ions fixed in the solid | 1 Ions free in the solution"),
    q("Give reasons:\n(i) Platinum, gold and silver are used to make jewellery.\n(ii) Aluminium is used to make cooking utensils.\n(iii) Carbonate and sulphide ores are usually converted into oxides before reduction.\n(iv) Hydrogen is not given off when a metal reacts with nitric acid.\n(v) Pure gold is not used for ornaments.", "(i) They are lustrous and very little reactive, so they do not corrode.\n(ii) It is light, conducts heat well and has a protective oxide layer.\n(iii) It is easier to get a metal from its oxide than from its carbonate or sulphide.\n(iv) Nitric acid is a strong oxidising agent and oxidises the hydrogen to water.\n(v) Pure (24 carat) gold is very soft, so silver or copper is mixed with it.", "1 Part (i) | 1 Part (ii) | 1 Part (iii) | 1 Part (iv) | 1 Part (v)"),
  ],
  cases: [
    caseStudy("Why does iron rust?", "Three iron nails are kept in test tubes A, B and C. A has a little water and air. B has boiled distilled water with a layer of oil on top. C has dry air with anhydrous calcium chloride. The tubes are left for a few days.",
      ["In which test tube will the nail rust?", "A"],
      ["Why is oil poured on the water in B?", "To stop air from dissolving in the water"],
      ["What is the use of anhydrous calcium chloride in C? What does the activity show?", "It absorbs the moisture from the air.\nThe activity shows that both air and water are needed for iron to rust.", "1 Absorbs moisture | 1 Both air and water are needed"],
      ["Write two methods to protect iron from rusting.", "Painting, oiling, greasing, galvanising, chrome plating or making an alloy (any two)", "1 First method | 1 Second method"]),
    caseStudy("Useful alloys", "A pure metal can often be made better by mixing small amounts of other substances with it. Such a mixture is called an alloy. Iron mixed with a little carbon is hard and strong, and iron mixed with nickel and chromium does not rust.",
      ["What is an alloy?", "A homogeneous mixture of two or more metals, or of a metal and a non-metal"],
      ["Name the alloy of iron, nickel and chromium.", "Stainless steel"],
      ["Name the metals in brass and in solder.", "Brass: copper and zinc\nSolder: lead and tin", "1 Brass | 1 Solder"],
      ["Which property of solder makes it useful for joining electrical wires? How does the electrical conductivity of an alloy compare with that of the pure metal?", "Solder has a low melting point.\nThe electrical conductivity of an alloy is less than that of the pure metal.", "1 Low melting point | 1 Less conductivity"]),
  ],
};
