import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 8, Introduction to Trigonometry. Chapter 9 has "Trigonometry" in its title too, so its name is ruled out here. */
export const ch08: BankChapter = {
  match: /^(?!.*application).*trigonometry/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("If sin A = 3/5 and A is an acute angle, then cos A is", "4/5", "3/4", "5/4", "2/5", "cos A = √(1 − 9/25) = 4/5."),
    mcq("The value of sin 60° cos 30° + sin 30° cos 60° is", "1", "0", "√3/2", "1/2", "√3/2 × √3/2 + 1/2 × 1/2 = 3/4 + 1/4 = 1."),
    mcq("If tan θ = 1 and θ is acute, then θ is", "45°", "30°", "60°", "90°", "tan 45° = 1."),
    mcq("The value of 9 sec² A − 9 tan² A is", "9", "1", "0", "8", "9(sec² A − tan² A) = 9 × 1 = 9."),
    mcq("In △ABC, ∠B = 90°, AB = 24 cm and BC = 7 cm. Then sin A is", "7/25", "24/25", "7/24", "25/7", "AC = 25 cm and sin A = BC/AC = 7/25."),
    mcq("The value of 2 tan 30° ÷ (1 + tan² 30°) is", "sin 60°", "cos 60°", "tan 60°", "sin 30°", "(2/√3) ÷ (4/3) = √3/2 = sin 60°."),
    mcq("If sin θ = cos θ and 0° < θ < 90°, then the value of 2 tan θ + cos² θ is", "5/2", "3/2", "2", "3", "θ = 45°, so the value is 2 + 1/2 = 5/2."),
    mcq("The value of (1 + tan θ + sec θ)(1 + cot θ − cosec θ) is", "2", "0", "1", "−1", "It equals [(cos θ + sin θ)² − 1]/(sin θ cos θ) = 2."),
    mcq("The value of 2 tan² 45° + cos² 30° − sin² 60° is", "2", "1", "3", "7/2", "2 × 1 + 3/4 − 3/4 = 2."),
    mcq("If sec θ + tan θ = 5, then sec θ − tan θ is", "1/5", "5", "−5", "1", "(sec θ + tan θ)(sec θ − tan θ) = 1."),
  ],
  ar: [
    ar("For an acute angle θ, the value of sin θ can never be 4/3.", "In a right triangle the hypotenuse is the longest side.", 0, "sin θ = opposite side ÷ hypotenuse, which is less than 1 because the hypotenuse is longest."),
    ar("The value of sin θ increases as θ increases from 0° to 90°.", "The value of cos θ increases as θ increases from 0° to 90°.", 2, "sin θ goes up from 0 to 1, but cos θ goes down from 1 to 0, so the reason is false."),
  ],
  two: [
    q("If 15 cot A = 8, find sin A and sec A.", "cot A = 8/15, so take adjacent = 8, opposite = 15 and hypotenuse = 17.\nsin A = 15/17, sec A = 17/8", "1 Hypotenuse 17 | 1 15/17 and 17/8"),
    q("Evaluate: (cos 45°)/(sec 30° + cosec 30°).", "= (1/√2) ÷ (2/√3 + 2) = √3/(2√2(1 + √3))\n= (3√2 − √6)/8", "1 Correct values | 1 (3√2 − √6)/8"),
    q("If tan (A + B) = √3 and tan (A − B) = 1/√3, 0° < A + B ≤ 90°, A > B, find A and B.", "A + B = 60° and A − B = 30°\nA = 45°, B = 15°", "1 60° and 30° | 1 45° and 15°"),
    q("If tan A = 3/4, find the value of (1 − cos A)/(1 + cos A).", "Hypotenuse = 5, so cos A = 4/5\n(1/5)/(9/5) = 1/9", "1 cos A = 4/5 | 1 1/9"),
    q("If sin A + sin² A = 1, find the value of cos² A + cos⁴ A.", "sin A = 1 − sin² A = cos² A\ncos² A + cos⁴ A = sin A + sin² A = 1", "1 sin A = cos² A | 1 1"),
  ],
  three: [
    q("Prove that (cosec θ − cot θ)² = (1 − cos θ)/(1 + cos θ).", "LHS = (1/sin θ − cos θ/sin θ)² = (1 − cos θ)²/sin² θ\n= (1 − cos θ)²/(1 − cos² θ)\n= (1 − cos θ)²/[(1 − cos θ)(1 + cos θ)] = (1 − cos θ)/(1 + cos θ) = RHS", "1 (1 − cos θ)²/sin² θ | 1 sin² θ = 1 − cos² θ | 1 Factors and gets the RHS"),
    q("Prove that cos A/(1 + sin A) + (1 + sin A)/cos A = 2 sec A.", "LHS = [cos² A + (1 + sin A)²]/[cos A(1 + sin A)]\n= [cos² A + sin² A + 1 + 2 sin A]/[cos A(1 + sin A)]\n= 2(1 + sin A)/[cos A(1 + sin A)] = 2/cos A = 2 sec A", "1 Common denominator | 1 Uses sin² A + cos² A = 1 | 1 2 sec A"),
    q("Evaluate: (5 cos² 60° + 4 sec² 30° − tan² 45°)/(sin² 30° + cos² 30°).", "5 × 1/4 + 4 × 4/3 − 1 = 5/4 + 16/3 − 1 = 67/12\nDenominator = 1/4 + 3/4 = 1\nValue = 67/12", "1 Correct values | 1 Denominator 1 | 1 67/12"),
    q("Prove that (sin A + cosec A)² + (cos A + sec A)² = 7 + tan² A + cot² A.", "LHS = sin² A + cosec² A + 2 + cos² A + sec² A + 2\n= 1 + 4 + cosec² A + sec² A\n= 5 + (1 + cot² A) + (1 + tan² A) = 7 + tan² A + cot² A = RHS", "1 Expands both squares | 1 sin² A + cos² A = 1 | 1 Uses the other identities to get the RHS"),
    q("Prove that √((1 + sin A)/(1 − sin A)) = sec A + tan A, where A is an acute angle.", "Multiply the numerator and the denominator by (1 + sin A):\n√((1 + sin A)²/(1 − sin² A)) = √((1 + sin A)²/cos² A)\n= (1 + sin A)/cos A = sec A + tan A", "1 Multiplies by 1 + sin A | 1 1 − sin² A = cos² A | 1 sec A + tan A"),
  ],
  five: [
    q("In △PQR, right-angled at Q, PR + QR = 25 cm and PQ = 5 cm.\n(i) Find PR and QR.\n(ii) Find sin P, cos P and tan P.\n(iii) Verify that sin² P + cos² P = 1.", "(i) Let QR = x cm, so PR = 25 − x.\n(25 − x)² = x² + 25, so 625 − 50x = 25 and x = 12\nQR = 12 cm, PR = 13 cm\n(ii) sin P = 12/13, cos P = 5/13, tan P = 12/5\n(iii) 144/169 + 25/169 = 1. Verified.", "1 Equation | 1 12 cm and 13 cm | 1½ Three ratios | 1½ Verified with working"),
    q("Prove that tan θ/(1 − cot θ) + cot θ/(1 − tan θ) = 1 + sec θ cosec θ.", "Write in sin and cos: tan θ/(1 − cot θ) = sin² θ/[cos θ(sin θ − cos θ)]\ncot θ/(1 − tan θ) = cos² θ/[sin θ(cos θ − sin θ)] = −cos² θ/[sin θ(sin θ − cos θ)]\nSum = (sin³ θ − cos³ θ)/[sin θ cos θ(sin θ − cos θ)]\n= (sin² θ + sin θ cos θ + cos² θ)/(sin θ cos θ)\n= (1 + sin θ cos θ)/(sin θ cos θ) = 1 + sec θ cosec θ", "1 First term in sin and cos | 1 Second term in sin and cos | 1 Single fraction with sin³ θ − cos³ θ | 1 Factors the difference of cubes | 1 1 + sec θ cosec θ"),
    q("If tan θ + sin θ = m and tan θ − sin θ = n, show that m² − n² = 4√(mn).", "m² − n² = (m + n)(m − n) = (2 tan θ)(2 sin θ) = 4 tan θ sin θ\nmn = tan² θ − sin² θ = sin² θ(1/cos² θ − 1)\n= sin² θ(1 − cos² θ)/cos² θ = sin² θ tan² θ\n√(mn) = sin θ tan θ (θ acute)\nSo m² − n² = 4√(mn).", "1 m + n and m − n | 1 m² − n² = 4 tan θ sin θ | 1 mn = tan² θ − sin² θ | 1 mn = sin² θ tan² θ | 1 Conclusion"),
  ],
  cases: [
    caseStudy("The ramp", "A school builds a straight ramp for wheelchairs. The ramp is 13 m long along its slope and its top is 5 m above the ground. Let the ramp make an angle θ with the ground.",
      ["Write the value of sin θ.", "5/13"],
      ["Find the horizontal length covered by the ramp.", "√(169 − 25) = 12 m"],
      ["Find the values of tan θ and sec θ.", "tan θ = 5/12\nsec θ = 13/12", "1 5/12 | 1 13/12"],
      ["Verify that 1 + tan² θ = sec² θ for this ramp, if its horizontal length is 12 m.", "1 + 25/144 = 169/144\nsec² θ = (13/12)² = 169/144. Verified.", "1 LHS = 169/144 | 1 RHS = 169/144"]),
    caseStudy("A paper sail", "For a boat model, Meera cuts a paper sail in the shape of a right triangle ABC with ∠B = 90°, AB = 10 cm and ∠A = 60°.",
      ["What is the measure of ∠C?", "30°"],
      ["Which trigonometric ratio of ∠A connects AB and BC?", "tan A = BC/AB"],
      ["Find the lengths of BC and AC.", "BC = 10 tan 60° = 10√3 cm\nAC = 10/cos 60° = 20 cm", "1 10√3 cm | 1 20 cm"],
      ["Find the value of sin A cos C + cos A sin C for this sail.", "sin 60° cos 30° + cos 60° sin 30°\n= 3/4 + 1/4 = 1", "1 Correct values | 1 1"]),
  ],
};
