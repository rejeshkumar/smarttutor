import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 6, Triangles. */
export const ch06: BankChapter = {
  match: /triangle/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("In △ABC, DE ∥ BC with D on AB and E on AC. If AD = 3 cm, DB = 5 cm and AE = 4.5 cm, then EC is", "7.5 cm", "2.7 cm", "6.5 cm", "12 cm", "AD/DB = AE/EC gives EC = 4.5 × 5/3 = 7.5 cm."),
    mcq("△ABC ~ △DEF. If AB = 4 cm, DE = 6 cm and BC = 5 cm, then EF is", "7.5 cm", "3.3 cm", "7 cm", "10 cm", "AB/DE = BC/EF gives EF = 5 × 6/4 = 7.5 cm."),
    mcq("If △PQR ~ △XYZ, ∠P = 50° and ∠Y = 60°, then ∠R is", "70°", "50°", "60°", "110°", "∠Q = ∠Y = 60°, so ∠R = 180° − 50° − 60° = 70°."),
    mcq("Which of these is always true?", "All equilateral triangles are similar", "All isosceles triangles are similar", "All right triangles are similar", "All rectangles are similar", "All angles of every equilateral triangle are 60°."),
    mcq("A pole 6 m high casts a shadow 4 m long. At the same time a tower casts a shadow 28 m long. The height of the tower is", "42 m", "18.7 m", "36 m", "30 m", "By similar triangles, height/28 = 6/4, so height = 42 m."),
    mcq("The perimeters of two similar triangles are 25 cm and 15 cm. If a side of the first is 9 cm, the corresponding side of the second is", "5.4 cm", "15 cm", "6 cm", "3.6 cm", "Side = 9 × 15/25 = 5.4 cm."),
    mcq("In △ABC and △DEF, AB/DE = BC/FD. The triangles are similar if", "∠B = ∠D", "∠B = ∠E", "∠A = ∠D", "∠A = ∠F", "The equal angles must lie between the proportional sides: ∠B between AB and BC, and ∠D between DE and FD."),
    mcq("In △ABC, DE ∥ BC with D on AB and E on AC. If AD = x, DB = x − 2, AE = x + 2 and EC = x − 1, then x is", "4", "2", "3", "5", "x(x − 1) = (x + 2)(x − 2) gives x = 4."),
    mcq("The diagonals of a trapezium ABCD with AB ∥ DC meet at O. If AO = 3 cm, OC = 6 cm and BO = 4 cm, then OD is", "8 cm", "2 cm", "4.5 cm", "7 cm", "△AOB ~ △COD, so AO/OC = BO/OD and OD = 8 cm."),
    mcq("△ABC ~ △PQR and AM and PN are their medians. If AB : PQ = 2 : 3 and AM = 5 cm, then PN is", "7.5 cm", "10 cm", "3.3 cm", "11.25 cm", "Medians of similar triangles are in the ratio of the corresponding sides: PN = 5 × 3/2."),
  ],
  ar: [
    ar("The line joining the midpoints of two sides of a triangle is parallel to the third side.", "If a line divides two sides of a triangle in the same ratio, it is parallel to the third side.", 0, "Midpoints divide the two sides in the same ratio, 1 : 1, so the line is parallel to the third side."),
    ar("Two triangles with sides 3 cm, 4 cm, 5 cm and 6 cm, 8 cm, 12 cm are similar.", "Two triangles are similar if their corresponding sides are in the same ratio.", 3, "3/6 = 4/8 = 1/2 but 5/12 is not 1/2, so the triangles are not similar."),
  ],
  two: [
    q("In △PQR, E and F are points on PQ and PR. PE = 4 cm, QE = 4.5 cm, PF = 8 cm and RF = 9 cm. Is EF ∥ QR? Give a reason.", "PE/QE = 4/4.5 = 8/9 and PF/RF = 8/9\nThe ratios are equal, so EF ∥ QR by the converse of the Basic Proportionality Theorem.", "1 Both ratios 8/9 | 1 EF ∥ QR, with reason"),
    q("In △ABC, D is on BC such that ∠ADC = ∠BAC. Show that CA² = CB × CD.", "In △ADC and △BAC, ∠ADC = ∠BAC and ∠C is common.\nSo △ADC ~ △BAC (AA), and CA/CB = CD/CA, which gives CA² = CB × CD.", "1 Similar by AA | 1 Ratio and result"),
    q("The diagonals of quadrilateral ABCD meet at O such that AO/BO = CO/DO. Show that ABCD is a trapezium.", "AO/CO = BO/DO and ∠AOB = ∠COD, so △AOB ~ △COD (SAS).\n∠OAB = ∠OCD, which are alternate angles, so AB ∥ DC and ABCD is a trapezium.", "1 Similar triangles | 1 AB ∥ DC"),
    q("A girl 90 cm tall walks away from the base of a lamp post at 1.2 m/s. The lamp is 3.6 m above the ground. Find the length of her shadow after 4 seconds.", "Distance walked = 4.8 m. Let the shadow be x m.\n3.6/0.9 = (4.8 + x)/x, so 4x = 4.8 + x and x = 1.6 m", "1 Similar triangles, correct ratio | 1 1.6 m"),
    q("In a right triangle ABC with ∠B = 90°, BD ⊥ AC. If AD = 4 cm and DC = 9 cm, find BD.", "△ADB ~ △BDC (AA), so AD/BD = BD/DC\nBD² = 4 × 9 = 36, so BD = 6 cm", "1 Similar triangles and ratio | 1 6 cm"),
  ],
  three: [
    q("E is a point on the side AD produced of a parallelogram ABCD and BE meets CD at F. Show that △ABE ~ △CFB.", "In △ABE and △CFB:\n∠A = ∠C (opposite angles of a parallelogram)\n∠AEB = ∠CBF (alternate angles, AE ∥ BC)\nSo △ABE ~ △CFB (AA).", "1 ∠A = ∠C with reason | 1 ∠AEB = ∠CBF with reason | 1 AA similarity"),
    q("In trapezium ABCD, AB ∥ DC. E and F are points on AD and BC such that EF ∥ AB. Show that AE/ED = BF/FC.", "Join AC to meet EF at G.\nIn △ADC, EG ∥ DC, so AE/ED = AG/GC.\nIn △CAB, GF ∥ AB, so AG/GC = BF/FC.\nHence AE/ED = BF/FC.", "½ Joins AC | 1 AE/ED = AG/GC | 1 AG/GC = BF/FC | ½ Conclusion"),
    q("In △ABC, the altitudes AD and CE meet at P. Show that (i) △AEP ~ △CDP, (ii) △ABD ~ △CBE.", "(i) ∠AEP = ∠CDP = 90° and ∠APE = ∠CPD (vertically opposite), so △AEP ~ △CDP (AA).\n(ii) ∠ADB = ∠CEB = 90° and ∠B is common, so △ABD ~ △CBE (AA).", "1½ Part (i) | 1½ Part (ii)"),
    q("△ABC ~ △PQR. AM and PN are medians of the two triangles. Prove that AM/PN = AB/PQ.", "AB/PQ = BC/QR = (2BM)/(2QN) = BM/QN\nAlso ∠B = ∠Q.\nSo △ABM ~ △PQN (SAS), and AM/PN = AB/PQ.", "1 AB/PQ = BM/QN | 1 △ABM ~ △PQN by SAS | 1 AM/PN = AB/PQ"),
    q("CD and GH are the bisectors of ∠ACB and ∠EGF, with D and H on the sides AB and FE of △ABC and △FEG. If △ABC ~ △FEG, show that CD/GH = AC/FG.", "∠A = ∠F and ∠ACB = ∠FGE, so half angles are equal: ∠ACD = ∠FGH.\nSo △ACD ~ △FGH (AA).\nHence CD/GH = AC/FG.", "1 ∠A = ∠F and ∠ACD = ∠FGH | 1 AA similarity | 1 Ratio of sides"),
  ],
  five: [
    q("State and prove the Basic Proportionality Theorem (Thales Theorem).", "Statement: If a line is drawn parallel to one side of a triangle to meet the other two sides in different points, it divides those sides in the same ratio.\nGiven: in △ABC, DE ∥ BC with D on AB and E on AC. To prove: AD/DB = AE/EC.\nConstruction: join BE and CD; draw EN ⊥ AB and DM ⊥ AC.\narea(ADE)/area(BDE) = (½ × AD × EN)/(½ × DB × EN) = AD/DB\narea(ADE)/area(CDE) = (½ × AE × DM)/(½ × EC × DM) = AE/EC\n△BDE and △CDE are on the same base DE and between the same parallels, so their areas are equal.\nHence AD/DB = AE/EC.", "1 Statement | 1 Given, to prove and construction | 1 First ratio of areas | 1 Second ratio of areas | 1 Equal areas and conclusion"),
    q("Sides AB and AC and median AD of △ABC are proportional to sides PQ and PR and median PM of △PQR. Show that △ABC ~ △PQR.", "Extend AD to E so that DE = AD, and PM to L so that ML = PM. Join CE and RL.\nABEC and PQLR have diagonals bisecting each other, so they are parallelograms: CE = AB and RL = PQ.\nAB/PQ = AC/PR = AD/PM gives CE/RL = AC/PR = AE/PL, so △ACE ~ △PRL (SSS) and ∠CAE = ∠RPL.\nIn the same way ∠BAE = ∠QPL. Adding, ∠BAC = ∠QPR.\nWith AB/PQ = AC/PR, △ABC ~ △PQR (SAS).", "1 Construction | 1 CE = AB and RL = PQ | 1 △ACE ~ △PRL | 1 ∠BAC = ∠QPR | 1 SAS similarity"),
    q("(i) In a right triangle ABC with ∠B = 90°, BD ⊥ AC. Prove that △ADB ~ △ABC and △BDC ~ △ABC.\n(ii) Hence show that AB² + BC² = AC².", "(i) In △ADB and △ABC, ∠ADB = ∠ABC = 90° and ∠A is common, so they are similar (AA).\nIn △BDC and △ABC, ∠BDC = ∠ABC = 90° and ∠C is common, so they are similar (AA).\n(ii) From the first pair AB/AC = AD/AB, so AB² = AC × AD.\nFrom the second pair BC/AC = DC/BC, so BC² = AC × DC.\nAdding: AB² + BC² = AC(AD + DC) = AC².", "1 First pair similar | 1 Second pair similar | 1 AB² = AC × AD | 1 BC² = AC × DC | 1 Adds to get AC²"),
  ],
  cases: [
    caseStudy("Measuring a tree", "Rohan places a small mirror flat on the ground 9 m from the foot of a tree. He steps back until he can see the top of the tree in the mirror. He is then 1.5 m from the mirror, and his eyes are 1.4 m above the ground. The light makes equal angles with the ground on both sides of the mirror.",
      ["Which similarity criterion shows that the two right triangles formed are similar?", "AA"],
      ["What is the ratio of the distance of the tree from the mirror to Rohan's distance from it?", "9 : 1.5 = 6 : 1"],
      ["Find the height of the tree.", "Height/1.4 = 9/1.5\nHeight = 1.4 × 6 = 8.4 m", "1 Correct proportion | 1 8.4 m"],
      ["Another tree is 11.2 m high. How far from its foot must the mirror be, if Rohan again stands 1.5 m from the mirror?", "11.2/1.4 = d/1.5\nd = 8 × 1.5 = 12 m", "1 Correct proportion | 1 12 m"]),
    caseStudy("Roof truss", "A carpenter makes a triangular roof frame ABC with AB = 6 m, AC = 7.5 m and BC = 9 m. He fixes a beam DE parallel to BC, with D on AB and E on AC, so that AD = 2 m.",
      ["What is the length of DB?", "6 − 2 = 4 m"],
      ["Name the triangle similar to △ABC.", "△ADE"],
      ["Find AE and EC.", "AE/AC = AD/AB = 1/3, so AE = 2.5 m\nEC = 7.5 − 2.5 = 5 m", "1 AE = 2.5 m | 1 EC = 5 m"],
      ["Find the length of the beam DE and the perimeter of △ADE.", "DE = 9/3 = 3 m\nPerimeter = 2 + 2.5 + 3 = 7.5 m", "1 3 m | 1 7.5 m"]),
  ],
};
