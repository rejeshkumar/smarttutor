import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 10, Circles. "Areas Related to Circles" is chapter 11, so it is ruled out here. */
export const ch10: BankChapter = {
  match: /^(?!.*area).*circle/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The number of tangents that can be drawn to a circle from a point inside it is", "0", "1", "2", "infinitely many", "Every line through an inside point cuts the circle at two points."),
    mcq("From a point Q, the tangent to a circle is 24 cm long and Q is 25 cm from the centre. The radius is", "7 cm", "12 cm", "15 cm", "24.5 cm", "r = √(25² − 24²) = √49 = 7 cm."),
    mcq("The angle between a tangent to a circle and the radius through the point of contact is", "90°", "45°", "60°", "180°", "The tangent at any point is perpendicular to the radius through that point."),
    mcq("TP and TQ are tangents to a circle with centre O and ∠POQ = 110°. Then ∠PTQ is", "70°", "110°", "55°", "90°", "∠PTQ + ∠POQ = 180°."),
    mcq("PA and PB are tangents to a circle from P. If PA = 9 cm and ∠APB = 60°, the length of chord AB is", "9 cm", "4.5 cm", "9√3 cm", "18 cm", "PA = PB and the angle between them is 60°, so △PAB is equilateral."),
    mcq("The distance between two parallel tangents of a circle of radius 5 cm is", "10 cm", "5 cm", "2.5 cm", "20 cm", "Parallel tangents touch the circle at the ends of a diameter."),
    mcq("A line that meets a circle at two different points is called a", "secant", "tangent", "radius", "diameter", "A secant cuts the circle at two points. A tangent meets it at only one."),
    mcq("A quadrilateral ABCD is drawn to circumscribe a circle. If AB = 6 cm, BC = 7 cm and CD = 4 cm, then AD is", "3 cm", "5 cm", "9 cm", "17 cm", "AB + CD = BC + AD gives AD = 10 − 7 = 3 cm."),
    mcq("PA and PB are tangents from P to a circle with centre O. If ∠APB = 80°, then ∠POA is", "50°", "40°", "80°", "100°", "∠APO = 40° and ∠OAP = 90°, so ∠POA = 50°."),
    mcq("The tangents from P to a circle of radius 6 cm are perpendicular to each other. The length of each tangent is", "6 cm", "6√2 cm", "3 cm", "12 cm", "The radii and tangents form a square of side 6 cm."),
  ],
  ar: [
    ar("Exactly two tangents can be drawn to a circle from a point outside it.", "The tangents at the two ends of a diameter are parallel to each other.", 1, "Both statements are true, but parallel tangents never meet at an outside point, so the reason does not explain the assertion."),
    ar("Two tangents to a circle can never be parallel.", "The tangent at a point of a circle is perpendicular to the radius through that point.", 3, "The tangents at the two ends of a diameter are both perpendicular to it, so they are parallel. The assertion is false."),
  ],
  two: [
    q("Two concentric circles have radii 5 cm and 3 cm. Find the length of the chord of the larger circle that touches the smaller circle.", "Half the chord = √(5² − 3²) = 4 cm\nLength = 8 cm", "1 Half the chord is 4 cm | 1 8 cm"),
    q("Prove that the tangents drawn at the ends of a diameter of a circle are parallel.", "Let AB be a diameter and l and m the tangents at A and B.\nEach tangent is perpendicular to AB, so the alternate angles are both 90° and l ∥ m.", "1 Both perpendicular to AB | 1 Parallel, with reason"),
    q("Tangents PA and PB are drawn to a circle with centre O from an outside point P. If ∠PAB = 65°, find ∠APB and ∠AOB.", "PA = PB, so ∠PBA = 65° and ∠APB = 50°\n∠AOB = 180° − 50° = 130°", "1 50° | 1 130°"),
    q("A point P is 13 cm from the centre of a circle of radius 5 cm. Find the total length of the two tangents from P.", "Each tangent = √(169 − 25) = 12 cm\nTotal = 24 cm", "1 12 cm | 1 24 cm"),
    q("A circle touches the side BC of △ABC at P and the sides AB and AC produced at Q and R. If the perimeter of △ABC is 24 cm, find AQ.", "BQ = BP and CP = CR, so perimeter = AB + BQ + CR + AC = AQ + AR = 2AQ\nAQ = 12 cm", "1 Perimeter = 2AQ | 1 12 cm"),
  ],
  three: [
    q("Prove that the lengths of the tangents drawn from an outside point to a circle are equal.", "Let PA and PB be tangents from P to a circle with centre O. Join OA, OB and OP.\n∠OAP = ∠OBP = 90° (tangent ⊥ radius), OA = OB (radii), OP is common.\nSo △OAP ≅ △OBP (RHS) and PA = PB.", "1 Figure or set-up | 1 RHS congruence with reasons | 1 PA = PB"),
    q("A quadrilateral ABCD is drawn to circumscribe a circle. Prove that AB + CD = AD + BC.", "Let the sides AB, BC, CD, DA touch the circle at P, Q, R, S.\nAP = AS, BP = BQ, CR = CQ, DR = DS (tangents from a point)\nAdding: (AP + PB) + (CR + RD) = (AS + SD) + (BQ + QC)\nSo AB + CD = AD + BC.", "1 Four pairs of equal tangents, with reason | 1 Adds them | 1 Result"),
    q("PQ is a chord of length 8 cm of a circle of radius 5 cm. The tangents at P and Q meet at T. Find TP.", "OT cuts PQ at right angles at its midpoint R: PR = 4 cm and OR = √(25 − 16) = 3 cm.\n△TRP ~ △PRO, so TP/PO = PR/RO\nTP = 5 × 4/3 = 20/3 cm", "1 OR = 3 cm | 1 Similar triangles | 1 20/3 cm"),
    q("Two tangents TP and TQ are drawn to a circle with centre O from an outside point T. Prove that ∠PTQ = 2∠OPQ.", "Let ∠PTQ = θ. TP = TQ, so ∠TPQ = ∠TQP = ½(180° − θ) = 90° − θ/2\n∠OPT = 90°, so ∠OPQ = 90° − (90° − θ/2) = θ/2\nHence ∠PTQ = 2∠OPQ.", "1 ∠TPQ = 90° − θ/2 | 1 ∠OPQ = θ/2 | 1 Result"),
    q("Prove that a parallelogram circumscribing a circle is a rhombus.", "Let ABCD be the parallelogram. Tangents from a point are equal, so AB + CD = AD + BC.\nOpposite sides are equal: AB = CD and AD = BC, so 2AB = 2AD.\nThen AB = AD, so all four sides are equal and ABCD is a rhombus.", "1 AB + CD = AD + BC, with reason | 1 AB = AD | 1 Rhombus, with reason"),
  ],
  five: [
    q("(i) Prove that the tangent at any point of a circle is perpendicular to the radius through the point of contact.\n(ii) A tangent PQ at a point P of a circle of radius 5 cm meets a line through the centre O at Q so that OQ = 13 cm. Find PQ.", "(i) Let XY be the tangent at P to a circle with centre O. Take any other point Q on XY and join OQ.\nQ lies outside the circle, because a tangent meets the circle only at P. So OQ is longer than the radius: OQ > OP.\nThis is true for every point on XY except P, so OP is the shortest distance from O to XY. Hence OP ⊥ XY.\n(ii) PQ = √(13² − 5²) = √144 = 12 cm", "1 Figure or set-up | 1 OQ > OP, with reason | 1 Shortest distance, so perpendicular | 1 Uses the right angle at P | 1 12 cm"),
    q("A triangle ABC is drawn to circumscribe a circle of radius 4 cm. The point of contact D divides BC into BD = 8 cm and DC = 6 cm. Find the sides AB and AC.", "Let the circle touch AB at F and AC at E. BF = 8, CE = 6, AF = AE = x.\nSides: 14, x + 6, x + 8; semi-perimeter s = x + 14\nArea = √(s(s − a)(s − b)(s − c)) = √((x + 14)(x)(8)(6))\nAlso area = r × s = 4(x + 14)\n48x(x + 14) = 16(x + 14)², so 3x = x + 14 and x = 7\nAB = 15 cm, AC = 13 cm", "1 Equal tangents and sides in x | 1 Area by Heron's formula | 1 Area = 4(x + 14) | 1 x = 7 | 1 15 cm and 13 cm"),
    q("XY and X'Y' are two parallel tangents to a circle with centre O. Another tangent AB with point of contact C meets XY at A and X'Y' at B. Prove that ∠AOB = 90°. If OA = 6 cm and OB = 8 cm, find the radius of the circle.", "Let XY touch the circle at P and X'Y' at Q. PQ is a diameter through O.\n△OPA ≅ △OCA (RHS), so ∠POA = ∠COA. In the same way ∠QOB = ∠COB.\n∠POA + ∠COA + ∠COB + ∠QOB = 180°, so 2(∠COA + ∠COB) = 180° and ∠AOB = 90°.\nAB = √(36 + 64) = 10 cm, and OC ⊥ AB.\n½ × 10 × OC = ½ × 6 × 8, so OC = 4.8 cm", "1 First pair of congruent triangles | 1 Second pair of equal angles | 1 ∠AOB = 90° | 1 AB = 10 cm | 1 Radius 4.8 cm"),
  ],
  cases: [
    caseStudy("The bicycle wheel", "A bicycle wheel with centre O and radius 35 cm stands on flat ground and touches it at the point P. A nail lies at N on the ground, 84 cm from P.",
      ["What is the ground called with respect to the wheel?", "A tangent to the circle"],
      ["What is the measure of ∠OPN?", "90°"],
      ["Find the distance of the nail from the centre of the wheel.", "ON² = 35² + 84² = 1225 + 7056 = 8281\nON = 91 cm", "1 Uses the right angle | 1 91 cm"],
      ["If ON = 91 cm, find the shortest distance of the nail from the wheel's rim. Also give the length of the other tangent from N to the wheel.", "Shortest distance = 91 − 35 = 56 cm\nThe other tangent = 84 cm, as tangents from a point are equal.", "1 56 cm | 1 84 cm"]),
    caseStudy("The round lake", "A circular lake with centre O has two straight paths TA and TB which touch its edge at A and B. The paths meet at a tea stall T. The angle between them is 60° and OA = 50 m.",
      ["How are the lengths TA and TB related?", "They are equal."],
      ["Find ∠AOB.", "180° − 60° = 120°"],
      ["Find the length of the path TA.", "∠ATO = 30°, so tan 30° = 50/TA\nTA = 50√3 m", "1 ∠ATO = 30° | 1 50√3 m"],
      ["Find the distance of the tea stall from the centre of the lake and from the nearest point of its edge.", "sin 30° = 50/OT, so OT = 100 m\nNearest point: 100 − 50 = 50 m", "1 100 m | 1 50 m"]),
  ],
};
