import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 5, I'm Up and Down, and Round and Round (circles). */
export const ch05: BankChapter = {
  match: /up and down|round and round|^circles?$/i,
  mcq: [
    mcq("A chord is 5 cm from the centre of a circle of radius 13 cm. The length of the chord is", "24 cm", "12 cm", "18 cm", "26 cm", "Half the chord = √(13² − 5²) = 12 cm, so the chord is 24 cm."),
    mcq("An arc subtends an angle of 70° at the centre. The angle it subtends at a point on the remaining part of the circle is", "35°", "70°", "140°", "110°", "The angle at the centre is twice the angle on the remaining part of the circle."),
    mcq("AB is a diameter of a circle and C is another point on the circle. ∠ACB is", "90°", "180°", "60°", "45°", "The angle in a semicircle is 90°."),
    mcq("ABCD is a cyclic quadrilateral with ∠A = 75°. Then ∠C is", "105°", "75°", "15°", "285°", "Opposite angles of a cyclic quadrilateral add up to 180°."),
    mcq("How many circles can pass through three points that are not on one straight line?", "Exactly one", "None", "Exactly three", "Infinitely many", "Three non-collinear points fix a unique circle, their circumcircle."),
    mcq("Two chords AB and CD of a circle are 4 cm and 6 cm from the centre. Then", "AB is longer than CD", "AB is shorter than CD", "AB = CD", "AB = 2CD", "The longer chord is closer to the centre, and AB is closer."),
    mcq("In a circle with centre O and radius 12 cm, a chord AB subtends 60° at O. The length of AB is", "12 cm", "6 cm", "24 cm", "12√3 cm", "OA = OB and ∠AOB = 60°, so △OAB is equilateral and AB = 12 cm."),
    mcq("PQRS is a cyclic quadrilateral with ∠P = (2x + 10)° and ∠R = (3x − 20)°. The value of x is", "38", "30", "34", "36", "2x + 10 + 3x − 20 = 180, so 5x = 190 and x = 38."),
    mcq("The least possible radius of a circle through two points A and B with AB = 10 cm is", "5 cm", "10 cm", "2.5 cm", "20 cm", "The smallest circle has AB as its diameter, so its radius is 5 cm."),
    mcq("Points X and Y are on the major arc AB of a circle. If ∠AXB = 40°, then ∠AYB is", "40°", "80°", "140°", "50°", "Angles in the same segment of a circle are equal."),
  ],
  ar: [
    ar("The diameter is the longest chord of a circle.", "The nearer a chord is to the centre, the longer it is.", 0, "A diameter passes through the centre, so its distance is zero, the least possible. That makes it the longest chord."),
    ar("A quadrilateral with angles 80°, 95°, 100° and 85° in order is cyclic.", "The sum of the angles of any quadrilateral is 360°.", 1, "80° + 100° = 180°, so A is true. R is also true, but it holds for every quadrilateral and is not the reason."),
  ],
  two: [
    q("A chord of length 16 cm is at a distance of 6 cm from the centre of a circle. Find the radius.", "The perpendicular from the centre bisects the chord, so half the chord is 8 cm.\nr² = 8² + 6² = 100\nr = 10 cm", "½ Half the chord = 8 cm, with reason | 1 r² = 8² + 6² | ½ r = 10 cm"),
    q("In a circle with centre O, ∠OAB = 35°, where AB is a chord. Find ∠AOB and the angle subtended by AB at a point C on the major arc.", "OA = OB, so ∠OBA = 35°.\n∠AOB = 180° − 70° = 110°.\n∠ACB = ½ × 110° = 55°.", "1 ∠AOB = 110° with reason | 1 ∠ACB = 55° with reason"),
    q("Show that the triangle formed by a chord of a circle and its centre is isosceles.", "Let AB be a chord and O the centre.\nOA and OB are radii of the same circle, so OA = OB.\nHence △OAB is isosceles.", "1 OA = OB because both are radii | 1 Conclusion that △OAB is isosceles"),
    q("In a cyclic quadrilateral ABCD, ∠A = 2∠C and ∠B = 110°. Find ∠A, ∠C and ∠D.", "∠A + ∠C = 180°, so 3∠C = 180°, ∠C = 60° and ∠A = 120°.\n∠D = 180° − 110° = 70°.", "1 ∠C = 60° and ∠A = 120° | 1 ∠D = 70°"),
    q("AB is a diameter of a circle with AB = 10 cm. C is a point on the circle with AC = 6 cm. Find BC.", "∠ACB = 90° (angle in a semicircle).\nBC² = 10² − 6² = 64\nBC = 8 cm", "1 ∠ACB = 90° with reason | 1 BC = 8 cm"),
  ],
  three: [
    q("Prove that equal chords of a circle subtend equal angles at the centre.", "Given: a circle with centre O and chords AB = CD.\nTo prove: ∠AOB = ∠COD.\nIn △AOB and △COD:\nOA = OC (radii)\nOB = OD (radii)\nAB = CD (given)\nSo △AOB ≅ △COD (SSS), and ∠AOB = ∠COD (corresponding parts).", "½ Given and to prove (or a correct figure) | 1½ Three equal pairs with reasons | ½ SSS congruence | ½ ∠AOB = ∠COD"),
    q("Two parallel chords of lengths 6 cm and 8 cm are on opposite sides of the centre of a circle of radius 5 cm. Find the distance between them.", "Halves of the chords are 3 cm and 4 cm.\nDistance of the 6 cm chord = √(25 − 9) = 4 cm.\nDistance of the 8 cm chord = √(25 − 16) = 3 cm.\nThey are on opposite sides, so the distance between them = 4 + 3 = 7 cm.", "1 4 cm for the first chord | 1 3 cm for the second chord | 1 Adds to get 7 cm"),
    q("ABCD is a cyclic quadrilateral. Side CD is extended to a point E. Prove that ∠ADE = ∠ABC.", "∠ABC + ∠ADC = 180° (opposite angles of a cyclic quadrilateral)\n∠ADE + ∠ADC = 180° (linear pair, as C, D, E are on a line)\nSo ∠ABC + ∠ADC = ∠ADE + ∠ADC\nand ∠ADE = ∠ABC.", "1 ∠ABC + ∠ADC = 180° with reason | 1 ∠ADE + ∠ADC = 180° with reason | 1 Conclusion"),
    q("An isosceles triangle ABC with AB = AC is inscribed in a circle with centre O. Show that the altitude from A to BC passes through O.", "Let AM be the altitude from A to BC.\nIn right triangles AMB and AMC, AB = AC and AM is common, so they are congruent (RHS) and BM = CM.\nSo AM is the perpendicular bisector of the chord BC.\nO is at the same distance from B and C, so O lies on the perpendicular bisector of BC, which is the line AM. Hence the altitude from A passes through O.", "1½ Shows BM = CM by congruence | 1 O lies on the perpendicular bisector of BC, as OB = OC | ½ Conclusion"),
    q("In a circle with centre O, the chords AB and AC are equal. Show that O lies on the bisector of ∠BAC.", "Join OA, OB and OC.\nIn △OAB and △OAC:\nAB = AC (given)\nOB = OC (radii)\nOA = OA (common)\nSo △OAB ≅ △OAC (SSS) and ∠OAB = ∠OAC.\nHence OA bisects ∠BAC, so O lies on its bisector.", "1½ Three equal pairs with reasons | ½ SSS congruence | 1 ∠OAB = ∠OAC and conclusion"),
  ],
  five: [
    q("Prove that the angle subtended by an arc at the centre of a circle is twice the angle subtended by it at any point on the remaining part of the circle. (Take the case where the centre lies inside the angle.) Use it to find ∠ACB if ∠AOB = 130°, where C is on the major arc AB.", "Given: arc AB of a circle with centre O and a point C on the remaining part. Join CO and extend it to D.\nIn △OAC, OA = OC (radii), so ∠OAC = ∠OCA.\n∠AOD = ∠OAC + ∠OCA = 2∠OCA (exterior angle).\nSimilarly, in △OBC, ∠BOD = 2∠OCB.\nAdding: ∠AOD + ∠BOD = 2(∠OCA + ∠OCB), so ∠AOB = 2∠ACB.\nIf ∠AOB = 130°, then ∠ACB = 65°.", "1 Correct figure or set-up with CO extended to D | 1 ∠OAC = ∠OCA with reason | 1 ∠AOD = 2∠OCA by the exterior angle | 1 Similarly for △OBC, and adds to get ∠AOB = 2∠ACB | 1 ∠ACB = 65°"),
    q("Two parallel chords of lengths 10 cm and 24 cm are on the same side of the centre of a circle. The distance between them is 7 cm. Find the radius of the circle.", "Let the 24 cm chord be x cm from the centre. It is longer, so it is nearer; the 10 cm chord is (x + 7) cm away.\nHalf-chords are 12 cm and 5 cm.\nr² = x² + 12² and r² = (x + 7)² + 5²\nx² + 144 = x² + 14x + 49 + 25\n14x = 70, so x = 5.\nr² = 25 + 144 = 169, so r = 13 cm.", "1 Half-chords 12 cm and 5 cm, distances x and x + 7 | 1½ Both expressions for r² | 1½ x = 5 | 1 r = 13 cm"),
    q("(i) Prove that opposite angles of a cyclic quadrilateral add up to 180°.\n(ii) ABCD is a parallelogram inscribed in a circle. Show that it is a rectangle.", "(i) Let ABCD be a cyclic quadrilateral in a circle with centre O.\nArc BCD subtends ∠BAD at A, so the angle at the centre on that arc is 2∠BAD.\nArc BAD subtends ∠BCD at C, so the angle at the centre on that arc is 2∠BCD.\nThe two angles at the centre make a full turn: 2∠BAD + 2∠BCD = 360°, so ∠BAD + ∠BCD = 180°.\nThe angles of a quadrilateral add up to 360°, so ∠B + ∠D = 180° too.\n(ii) In a parallelogram ∠A = ∠C. As it is cyclic, ∠A + ∠C = 180°, so ∠A = 90°. A parallelogram with a right angle is a rectangle.", "1½ Both angles at the centre as twice the angles on the circle | 1 They add up to 360°, so ∠A + ∠C = 180° | ½ ∠B + ∠D = 180° | 1 ∠A = ∠C and ∠A + ∠C = 180° | 1 ∠A = 90°, so it is a rectangle"),
  ],
  cases: [
    caseStudy("The circular park", "A circular park has a radius of 25 m and its centre is O. A straight path AB, 48 m long, joins two gates A and B on the boundary. A lamp post stands at M, the midpoint of the path AB.",
      ["What is the angle between OM and AB?", "90°, because the line from the centre to the midpoint of a chord is perpendicular to the chord."],
      ["What is the length of AM?", "AM = 48/2 = 24 m"],
      ["Find the distance of the lamp post from the centre of the park.", "OM² = OA² − AM² = 25² − 24² = 625 − 576 = 49\nOM = 7 m", "1 Correct use of the Baudhāyana–Pythagoras theorem | 1 7 m"],
      ["Another straight path CD in the park is 7 m from the centre. How long is CD? Give a reason.", "OM = √(25² − 24²) = 7 m, so AB is also 7 m from the centre.\nChords at equal distances from the centre are equal, so CD = AB = 48 m.", "1 AB is also 7 m from the centre (or half of CD = 24 m) | 1 CD = 48 m"]),
    caseStudy("Photographers at a stage", "The edge of a round hall is a circle with centre O. A stage AB is a chord of this circle. From O, the stage is seen at an angle of 100°. Photographers P and Q stand at two different points on the major arc AB.",
      ["At what angle does P see the stage?", "∠APB = ½ × 100° = 50°"],
      ["At what angle does Q see the stage? Give a reason.", "50°, because angles in the same segment are equal."],
      ["A guard G stands on the minor arc AB. At what angle does the guard see the stage?", "APBG is a cyclic quadrilateral.\n∠AGB = 180° − 50° = 130°", "1 Uses opposite angles of a cyclic quadrilateral (or the reflex angle 260°) | 1 130°"],
      ["Find ∠OAB.", "OA = OB, so ∠OAB = ∠OBA = (180° − 100°)/2 = 40°.", "1 OA = OB, so the base angles are equal | 1 40°"]),
  ],
};
