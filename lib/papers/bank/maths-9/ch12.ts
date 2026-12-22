import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 12, Quadrilaterals. */
export const ch12: BankChapter = {
  match: /quadrilateral/i,
  mcq: [
    mcq("In a parallelogram ABCD, ∠A = 65°. Then ∠B is", "115°", "65°", "25°", "125°", "Adjacent angles of a parallelogram add up to 180°."),
    mcq("M and N are the midpoints of the sides AB and AC of △ABC. If BC = 14 cm, then MN is", "7 cm", "14 cm", "28 cm", "3.5 cm", "By the Midpoint Theorem MN = ½ BC."),
    mcq("The centroid of a triangle divides each median, starting from the vertex, in the ratio", "2 : 1", "1 : 2", "1 : 1", "3 : 1", "The centroid is two thirds of the way from the vertex to the midpoint of the opposite side."),
    mcq("The figure formed by joining the midpoints of the sides of any quadrilateral in order is always a", "parallelogram", "rectangle", "rhombus", "square", "By the Midpoint Theorem its opposite sides are parallel to a diagonal and half of it."),
    mcq("A parallelogram whose diagonals are equal is always a", "rectangle", "rhombus", "square", "kite", "Equal diagonals make adjacent triangles congruent, so every angle is 90°."),
    mcq("The angles of a quadrilateral are in the ratio 2 : 3 : 5 : 8. The greatest angle is", "160°", "100°", "120°", "80°", "18 parts = 360°, so 1 part = 20° and the greatest is 160°."),
    mcq("The diagonals of a rhombus are 10 cm and 24 cm. Each side is", "13 cm", "17 cm", "26 cm", "12 cm", "The diagonals bisect each other at right angles: √(5² + 12²) = 13 cm."),
    mcq("ABCD is a parallelogram with diagonals meeting at O. If OA = 3x and OC = x + 8, then AC is", "24", "12", "8", "4", "3x = x + 8 gives x = 4, so OA = 12 and AC = 24."),
    mcq("Which condition does NOT make a quadrilateral a parallelogram?", "One pair of opposite sides is equal", "Both pairs of opposite sides are equal", "The diagonals bisect each other", "Both pairs of opposite angles are equal", "One pair of equal sides is not enough; the same pair must also be parallel."),
    mcq("The perimeter of △ABC is 36 cm. The perimeter of the triangle formed by joining the midpoints of its sides is", "18 cm", "36 cm", "12 cm", "9 cm", "Each side of the new triangle is half of a side of △ABC."),
  ],
  ar: [
    ar("If the diagonals of a quadrilateral bisect each other at right angles, it is a rhombus.", "In a quadrilateral whose diagonals bisect each other at right angles, all four sides are equal.", 0, "The four right triangles made by the diagonals are congruent, so all sides are equal, which makes it a rhombus."),
    ar("Every quadrilateral with equal diagonals is a rectangle.", "The diagonals of a rectangle are equal.", 3, "An isosceles trapezium also has equal diagonals, so A is false."),
  ],
  two: [
    q("Two adjacent angles of a parallelogram are (3x − 10)° and (2x + 40)°. Find all its angles.", "(3x − 10) + (2x + 40) = 180\n5x = 150, so x = 30.\nThe angles are 80°, 100°, 80° and 100°.", "1 x = 30 | 1 80°, 100°, 80°, 100°"),
    q("Show that a diagonal of a parallelogram divides it into two congruent triangles.", "Let ABCD be a parallelogram with diagonal AC.\n∠BAC = ∠DCA and ∠BCA = ∠DAC (alternate angles), and AC is common.\nSo △ABC ≅ △CDA (ASA).", "1 Two pairs of alternate angles | 1 AC common, congruent by ASA"),
    q("In △ABC, AD is a median and G is the centroid. If AG = 8 cm, find GD and AD.", "AG : GD = 2 : 1, so GD = 4 cm.\nAD = 8 + 4 = 12 cm.", "1 GD = 4 cm | 1 AD = 12 cm"),
    q("In △PQR, S is the midpoint of PQ. A line through S parallel to QR meets PR at T. If PT = 5 cm and QR = 12 cm, find PR and ST.", "By the converse of the Midpoint Theorem, T is the midpoint of PR, so PR = 10 cm.\nBy the Midpoint Theorem, ST = ½ × 12 = 6 cm.", "1 PR = 10 cm with reason | 1 ST = 6 cm with reason"),
    q("The diagonals of a rectangle ABCD meet at O. If ∠AOB = 50°, find ∠OAB and ∠OBC.", "OA = OB (halves of equal diagonals), so ∠OAB = ∠OBA = (180° − 50°)/2 = 65°.\n∠OBC = 90° − 65° = 25°.", "1 ∠OAB = 65° | 1 ∠OBC = 25°"),
  ],
  three: [
    q("The diagonal AC of a parallelogram ABCD bisects ∠A. Show that it also bisects ∠C and that ABCD is a rhombus.", "∠BAC = ∠DAC (given).\n∠BAC = ∠DCA and ∠DAC = ∠BCA (alternate angles).\nSo ∠DCA = ∠BCA, and AC bisects ∠C.\nAlso ∠DAC = ∠DCA, so in △ACD, CD = AD.\nA parallelogram with two adjacent sides equal is a rhombus.", "1 Pairs of alternate angles | 1 AC bisects ∠C | 1 AD = CD, so it is a rhombus"),
    q("In a parallelogram ABCD, points P and Q are on the diagonal BD such that DP = BQ. Show that APCQ is a parallelogram.", "Let the diagonals meet at O. Then OA = OC and OB = OD.\nOD − DP = OB − BQ, so OP = OQ.\nThe diagonals AC and PQ of APCQ bisect each other at O.\nHence APCQ is a parallelogram.", "1 OA = OC and OB = OD | 1 OP = OQ | 1 Diagonals bisect each other, so it is a parallelogram"),
    q("Prove that the opposite sides of a parallelogram are equal.", "Let ABCD be a parallelogram. Join AC.\nIn △ABC and △CDA:\n∠BAC = ∠DCA (alternate angles, AB ∥ DC)\n∠BCA = ∠DAC (alternate angles, BC ∥ AD)\nAC = CA (common)\nSo △ABC ≅ △CDA (ASA), and AB = CD and BC = DA.", "1½ Three equal parts with reasons | ½ ASA congruence | 1 AB = CD and BC = DA"),
    q("In △ABC, M and N are the midpoints of AB and AC. D is any point on BC. Show that MN bisects AD.", "By the Midpoint Theorem, MN ∥ BC.\nLet MN meet AD at E. In △ABD, M is the midpoint of AB and ME ∥ BD.\nBy the converse of the Midpoint Theorem, E is the midpoint of AD.\nSo MN bisects AD.", "1 MN ∥ BC with reason | 1½ Uses the converse in △ABD | ½ E is the midpoint of AD"),
    q("ABCD is a quadrilateral with ∠A = 2∠B, ∠C = ∠A − 20° and ∠D = ∠B + 20°. Find the angles. Is ABCD a parallelogram? Give a reason.", "Let ∠B = x. Then 2x + x + (2x − 20) + (x + 20) = 360\n6x = 360, so x = 60.\n∠A = 120°, ∠B = 60°, ∠C = 100°, ∠D = 80°.\nNot a parallelogram, because opposite angles are not equal.", "1 Correct equation | 1 120°, 60°, 100°, 80° | 1 Not a parallelogram, with reason"),
  ],
  five: [
    q("State and prove the Midpoint Theorem.", "Statement: The segment joining the midpoints of two sides of a triangle is parallel to the third side and half of it.\nGiven: in △ABC, M and N are the midpoints of AB and AC.\nTo prove: MN ∥ BC and MN = ½ BC.\nConstruction: extend MN to P so that NP = MN. Join CP.\nIn △AMN and △CPN: AN = CN, MN = PN, ∠ANM = ∠CNP (vertically opposite). So △AMN ≅ △CPN (SAS).\nThen CP = AM = MB, and ∠MAN = ∠PCN, which are alternate angles, so CP ∥ AB.\nSo MB and CP are equal and parallel, and MBCP is a parallelogram.\nHence MP ∥ BC and MP = BC. As MN = ½ MP, MN ∥ BC and MN = ½ BC.", "1 Correct statement | 1 Construction with given and to prove | 1 △AMN ≅ △CPN with reasons | 1 MBCP is a parallelogram | 1 MN ∥ BC and MN = ½ BC"),
    q("ABCD is a quadrilateral. P, Q, R and S are the midpoints of AB, BC, CD and DA.\n(i) Prove that PQRS is a parallelogram.\n(ii) If AC = BD, what kind of parallelogram is PQRS? Justify.\n(iii) If AC = 10 cm and BD = 14 cm, find the perimeter of PQRS.", "(i) In △ABC, P and Q are midpoints, so PQ ∥ AC and PQ = ½ AC.\nIn △ADC, S and R are midpoints, so SR ∥ AC and SR = ½ AC.\nSo PQ ∥ SR and PQ = SR, and PQRS is a parallelogram.\n(ii) PS = ½ BD and PQ = ½ AC. If AC = BD then PQ = PS, so PQRS is a rhombus.\n(iii) PQ = SR = 5 cm and PS = QR = 7 cm. Perimeter = 24 cm.", "1 PQ ∥ AC and PQ = ½ AC | 1 SR ∥ AC and SR = ½ AC, so a parallelogram | 1½ Rhombus with reason | 1½ 24 cm with working"),
    q("ABCD is a parallelogram with AB ≠ BC. The bisectors of ∠A and ∠B meet at P.\n(i) Show that ∠APB = 90°.\n(ii) Hence show that the four angle bisectors of ABCD enclose a rectangle.\n(iii) What happens if AB = BC?", "(i) ∠A + ∠B = 180° (AD ∥ BC), so ½∠A + ½∠B = 90°.\nIn △APB, ∠APB = 180° − 90° = 90°.\n(ii) In the same way, the bisectors at B and C, at C and D, and at D and A meet at right angles. So the figure enclosed has four right angles, and it is a rectangle.\n(iii) ABCD is then a rhombus. The angle bisectors are its diagonals, and they all meet at one point, so no rectangle is formed.", "1 ∠A + ∠B = 180° | 1 ∠APB = 90° | 1½ All four angles are 90°, so a rectangle | 1½ Bisectors are the diagonals of a rhombus and meet at one point"),
  ],
  cases: [
    caseStudy("A folding gate", "A folding gate is made of equal metal strips joined so that every opening is a rhombus. When the gate is partly open, one rhombus ABCD has side 25 cm and its diagonal AC is 30 cm. The diagonals meet at O.",
      ["What is the angle between the diagonals AC and BD?", "90°"],
      ["What is the length of OA?", "15 cm, because the diagonals bisect each other."],
      ["Find the length of the diagonal BD.", "OB = √(25² − 15²) = √400 = 20 cm.\nBD = 40 cm.", "1 OB = 20 cm | 1 BD = 40 cm"],
      ["When the gate is opened more, ∠A becomes 90°. What is ABCD now, and how long is each diagonal?", "A rhombus with a right angle is a square.\nDiagonal = √(25² + 25²) = 25√2 cm (about 35.4 cm).", "1 Square | 1 25√2 cm"]),
    caseStudy("Finding the width of a pond", "Two trees B and C stand on opposite sides of a pond. Riya picks a point A on dry land, from which she can walk to both trees. She marks M, the midpoint of AB, and N, the midpoint of AC, and measures MN = 32 m.",
      ["What is the distance BC between the trees?", "BC = 2 × 32 = 64 m"],
      ["Which theorem did you use?", "The Midpoint Theorem"],
      ["If AB = 70 m and AC = 90 m, find the perimeter of the quadrilateral MBCN.", "MB = 35 m, BC = 2 × 32 = 64 m, CN = 45 m, NM = 32 m.\nPerimeter = 176 m.", "1 MB = 35 m and CN = 45 m | 1 176 m"],
      ["What kind of quadrilateral is MBCN? If ∠ABC = 58°, find ∠BMN.", "MN ∥ BC, so MBCN is a trapezium.\n∠BMN + ∠MBC = 180° (co-interior angles), so ∠BMN = 122°.", "1 Trapezium, as MN ∥ BC | 1 122°"]),
  ],
};
