import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 11, Electricity. "Magnetic Effects of Electric Current" is chapter 12, so it is ruled out here. */
export const ch11: BankChapter = {
  match: /^(?!.*magnet).*electric/i,
  mcq: [
    mcq("The SI unit of electric charge is the", "coulomb", "ampere", "volt", "ohm", "1 ampere is 1 coulomb per second."),
    mcq("A current of 0.5 A flows through a bulb for 10 minutes. The charge that flows is", "300 C", "5 C", "50 C", "20 C", "Q = It = 0.5 × 600 = 300 C."),
    mcq("A piece of wire is stretched to twice its length without losing any material. Its resistance becomes", "4 times", "2 times", "half", "the same", "The length doubles and the area becomes half, so R = ρl/A becomes 4 times."),
    mcq("Two resistors of 6 Ω and 3 Ω are joined in parallel. Their equivalent resistance is", "2 Ω", "9 Ω", "4.5 Ω", "18 Ω", "1/R = 1/6 + 1/3 = 1/2."),
    mcq("An instrument that is connected in series in a circuit to measure current is", "an ammeter", "a voltmeter", "a rheostat", "a plug key", "An ammeter is connected in series and a voltmeter in parallel."),
    mcq("The resistivity of a wire depends on", "its material", "its length", "its area of cross-section", "the current through it", "Resistivity is a property of the material (and its temperature)."),
    mcq("The commercial unit of electrical energy, 1 kWh, is equal to", "3.6 × 10⁶ J", "3.6 × 10³ J", "1000 J", "3600 J", "1 kWh = 1000 W × 3600 s."),
    mcq("A bulb is marked 220 V, 100 W. Its resistance when it glows is", "484 Ω", "2.2 Ω", "22000 Ω", "44 Ω", "R = V²/P = 48400/100 = 484 Ω."),
    mcq("If the current through a resistor is doubled, the heat produced in it in the same time becomes", "4 times", "2 times", "half", "8 times", "H = I²Rt."),
    mcq("Which of these expressions does not give electric power?", "IR²", "I²R", "VI", "V²/R", "P = VI = I²R = V²/R. IR² is not power."),
  ],
  ar: [
    ar("The filament of an electric bulb is made of tungsten.", "Tungsten has a high melting point.", 0, "The filament must become very hot and glow without melting."),
    ar("In a house, electrical appliances are connected in series.", "In a parallel circuit each appliance gets the full voltage of the supply.", 3, "Appliances are connected in parallel, so each gets the full voltage and has its own switch. The assertion is false."),
  ],
  two: [
    q("State Ohm's law. Write the relation between potential difference, current and resistance.", "The current through a metallic conductor is directly proportional to the potential difference across its ends, if its temperature stays the same.\nV = IR", "1 Statement | 1 V = IR"),
    q("How much work is done in moving a charge of 2 C between two points with a potential difference of 12 V? What is meant by a potential difference of 1 V?", "W = VQ = 12 × 2 = 24 J\nThe potential difference is 1 V when 1 J of work is done to move 1 C of charge.", "1 24 J | 1 Meaning of 1 V"),
    q("An electric iron of resistance 20 Ω takes a current of 5 A. Find the heat produced in 30 s.", "H = I²Rt = 5² × 20 × 30\n= 15000 J (1.5 × 10⁴ J)", "1 Formula with values | 1 15000 J"),
    q("Why are the coils of toasters and electric irons made of an alloy and not of a pure metal?", "The resistivity of an alloy is generally higher than that of its metals.\nAlloys do not oxidise (burn) easily at high temperatures.", "1 Higher resistivity | 1 Does not oxidise easily"),
  ],
  three: [
    q("Three resistors of 5 Ω, 8 Ω and 12 Ω are connected in series to a 6 V battery. Find (i) the total resistance, (ii) the current, (iii) the potential difference across the 12 Ω resistor.", "(i) R = 5 + 8 + 12 = 25 Ω\n(ii) I = 6/25 = 0.24 A\n(iii) V = 0.24 × 12 = 2.88 V", "1 25 Ω | 1 0.24 A | 1 2.88 V"),
    q("Resistors of 5 Ω, 10 Ω and 30 Ω are connected in parallel to a 12 V battery. Find (i) the current through each, (ii) the total current, (iii) the equivalent resistance.", "(i) 12/5 = 2.4 A, 12/10 = 1.2 A, 12/30 = 0.4 A\n(ii) 2.4 + 1.2 + 0.4 = 4 A\n(iii) R = 12/4 = 3 Ω", "1 Three currents | 1 4 A | 1 3 Ω"),
    q("On what factors does the resistance of a conductor depend? A wire of length 1 m and area of cross-section 10⁻⁶ m² has a resistance of 0.5 Ω. Find its resistivity.", "It depends on the length, the area of cross-section, the material and the temperature: R = ρl/A.\nρ = RA/l = 0.5 × 10⁻⁶/1\n= 5 × 10⁻⁷ Ω m", "1 Factors | 1 Formula with values | 1 5 × 10⁻⁷ Ω m"),
    q("An electric refrigerator rated 400 W works for 8 hours a day. Find the cost of the energy used in 30 days at ₹ 6 per kWh.", "Energy per day = 400 × 8 = 3200 Wh = 3.2 kWh\nEnergy in 30 days = 96 kWh\nCost = 96 × 6 = ₹ 576", "1 3.2 kWh a day | 1 96 kWh | 1 ₹ 576"),
    q("Show how three resistors of 6 Ω each can be connected to get a resistance of (i) 9 Ω, (ii) 4 Ω.", "(i) Two in parallel (3 Ω) and the third in series: 3 + 6 = 9 Ω\n(ii) Two in series (12 Ω) and the third in parallel with them: 1/R = 1/12 + 1/6 = 1/4, so R = 4 Ω", "1½ Part (i) | 1½ Part (ii)"),
  ],
  five: [
    q("(i) Derive the expression for the equivalent resistance of three resistors R₁, R₂ and R₃ in parallel.\n(ii) Two lamps, one rated 100 W at 220 V and the other 60 W at 220 V, are connected in parallel to a 220 V supply. Find the total current drawn.", "(i) The potential difference V is the same across each, and the total current I = I₁ + I₂ + I₃.\nI₁ = V/R₁, I₂ = V/R₂, I₃ = V/R₃ and I = V/R\nSo V/R = V/R₁ + V/R₂ + V/R₃, or 1/R = 1/R₁ + 1/R₂ + 1/R₃\n(ii) I = P/V = (100 + 60)/220 = 160/220\n= 0.73 A", "1 Same V, currents add up | 1 Ohm's law for each | 1 Result | 1 I = P/V with values | 1 0.73 A"),
    q("A 4 Ω resistor and a 12 Ω resistor are in parallel. This combination is in series with a 7 Ω resistor and a 10 V battery of negligible resistance.\n(i) Find the total resistance.\n(ii) Find the current from the battery.\n(iii) Find the potential difference across the parallel combination.\n(iv) Find the current in the 12 Ω resistor.", "(i) Parallel part: 4 × 12/(4 + 12) = 3 Ω\nTotal = 3 + 7 = 10 Ω\n(ii) I = 10/10 = 1 A\n(iii) V = 1 × 3 = 3 V\n(iv) 3/12 = 0.25 A", "1 3 Ω | 1 10 Ω | 1 1 A | 1 3 V | 1 0.25 A"),
    q("(i) State Joule's law of heating.\n(ii) Explain how an electric fuse works.\n(iii) A 1100 W kettle works on 220 V. Find the current through it. Should a 3 A or a 10 A fuse be used?", "(i) The heat produced in a resistor is proportional to the square of the current, to the resistance and to the time: H = I²Rt.\n(ii) A fuse is a wire of a metal or alloy of suitable melting point, joined in series. When the current is more than its rating, it gets heated and melts, and the circuit breaks.\n(iii) I = P/V = 1100/220 = 5 A\nA 10 A fuse, as a 3 A fuse would melt in normal use.", "1 Joule's law | 1 In series, suitable melting point | 1 Melts and breaks the circuit | 1 5 A | 1 10 A with reason"),
    q("The values of the current I in a resistor for different potential differences V are:\nI (A): 0.5, 1.0, 2.0, 3.0, 4.0\nV (V): 1.6, 3.4, 6.7, 10.2, 13.2\n(i) What kind of graph do you expect for V against I?\n(ii) Find the resistance from the ratio V/I.\n(iii) What is the current when V = 5 V?\n(iv) How would you join a voltmeter in this circuit?", "(i) A straight line through the origin (nearly)\n(ii) V/I is 3.2, 3.4, 3.35, 3.4 and 3.3, so R is about 3.3 Ω\n(iii) I = 5/3.3 = 1.5 A (approx.)\n(iv) In parallel with the resistor", "1 Straight line through the origin | 2 About 3.3 Ω | 1 About 1.5 A | 1 In parallel"),
  ],
  cases: [
    caseStudy("Festival lights", "Joseph buys a string of 20 small bulbs joined in series for a festival. When one bulb fuses, all the lights go out. In his house, when one bulb fuses, the others keep glowing.",
      ["How are the bulbs in the house connected?", "In parallel"],
      ["Why do all the lights on the string go out when one bulb fuses?", "The circuit breaks, so no current flows in a series circuit."],
      ["The string works on 220 V and each bulb has a resistance of 22 Ω. Find the total resistance and the current.", "R = 20 × 22 = 440 Ω\nI = 220/440 = 0.5 A", "1 440 Ω | 1 0.5 A"],
      ["Write two advantages of joining the appliances of a house in parallel.", "Each appliance gets the full voltage of the supply.\nEach has its own switch, and the others work even if one fails.", "1 First advantage | 1 Second advantage"]),
    caseStudy("The electricity bill", "Lata's home uses a 1500 W water heater for 1 hour, four 10 W LED bulbs for 6 hours each and a 60 W fan for 10 hours every day. Electrical energy costs ₹ 7 per unit.",
      ["What is 1 unit of electrical energy?", "1 kWh"],
      ["How much energy does the heater use in a day?", "1.5 kW × 1 h = 1.5 kWh"],
      ["Find the energy used by the bulbs and the fan in a day.", "Bulbs: 4 × 10 × 6 = 240 Wh = 0.24 kWh\nFan: 60 × 10 = 600 Wh = 0.6 kWh", "1 0.24 kWh | 1 0.6 kWh"],
      ["The total energy used in a day is 2.34 kWh. Find the cost for 30 days.", "Energy = 2.34 × 30 = 70.2 kWh\nCost = 70.2 × 7 = ₹ 491.40", "1 70.2 kWh | 1 ₹ 491.40"]),
  ],
};
