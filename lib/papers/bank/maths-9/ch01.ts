import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 1, Orienting Yourself: The Use of Coordinates. */
export const ch01: BankChapter = {
  match: /coordinate/i,
  mcq: [
    mcq("The point (−4, 7) lies in", "Quadrant II", "Quadrant I", "Quadrant III", "Quadrant IV", "The x-coordinate is negative and the y-coordinate is positive, so the point is in Quadrant II."),
    mcq("The distance of the point P(−3, 4) from the origin is", "5 units", "7 units", "1 unit", "25 units", "OP = √((−3)² + 4²) = √25 = 5 units."),
    mcq("The perpendicular distance of the point (6, −9) from the x-axis is", "9 units", "6 units", "−9 units", "15 units", "Distance from the x-axis is the size of the y-coordinate: |−9| = 9. A distance is never negative."),
    mcq("The distance between the points A(2, 3) and B(5, 7) is", "5 units", "7 units", "√7 units", "25 units", "AB = √((5 − 2)² + (7 − 3)²) = √(9 + 16) = 5 units."),
    mcq("The mirror image of the point (3, −5) in the x-axis is", "(3, 5)", "(−3, −5)", "(−3, 5)", "(−5, 3)", "Reflection in the x-axis keeps x and changes the sign of y."),
    mcq("A point lies on the y-axis at a distance of 4 units below the origin. Its coordinates are", "(0, −4)", "(−4, 0)", "(0, 4)", "(4, 0)", "On the y-axis x = 0, and below the origin y is negative."),
    mcq("The midpoint of the segment joining (−2, 5) and (6, −1) is", "(2, 2)", "(4, 3)", "(2, 3)", "(4, 2)", "Midpoint = ((−2 + 6)/2, (5 − 1)/2) = (2, 2)."),
    mcq("If the points (a, b) and (b, a) are the same point, then", "a = b", "a = −b", "a = 0 only", "b = 0 only", "Two points are the same only when their x-coordinates are equal and their y-coordinates are equal: a = b."),
    mcq("Three corners of a rectangle are (1, 1), (6, 1) and (6, 4). The fourth corner is", "(1, 4)", "(4, 1)", "(1, 6)", "(4, 6)", "The sides are parallel to the axes, so the fourth corner has x = 1 and y = 4."),
    mcq("If ab < 0 and a > 0, the point (a, b) lies in", "Quadrant IV", "Quadrant I", "Quadrant II", "Quadrant III", "ab < 0 with a > 0 means b < 0: x is positive and y is negative, so Quadrant IV."),
  ],
  ar: [
    ar("The point (0, −6) lies on the y-axis.", "The x-coordinate of every point on the y-axis is 0.", 0, "The x-coordinate of (0, −6) is 0, which is exactly why it is on the y-axis."),
    ar("The distance between the points (1, 2) and (4, 6) is 7 units.", "The distance between (x₁, y₁) and (x₂, y₂) is √((x₂ − x₁)² + (y₂ − y₁)²).", 3, "The formula is right, and it gives √(9 + 16) = 5 units, not 7."),
  ],
  two: [
    q("Find the distance between the points P(−1, 2) and Q(5, −6).", "PQ = √((5 − (−1))² + (−6 − 2)²)\n= √(6² + (−8)²) = √(36 + 64) = √100\n= 10 units", "½ Correct distance formula | 1 Correct substitution and squares (36 + 64) | ½ PQ = 10 units"),
    q("M(−7, 1) is the midpoint of the segment joining A(3, −4) and B(x, y). Find the coordinates of B.", "(3 + x)/2 = −7, so 3 + x = −14 and x = −17.\n(−4 + y)/2 = 1, so −4 + y = 2 and y = 6.\nB is (−17, 6).", "1 x = −17 with working | 1 y = 6 with working"),
    q("A point P lies on the x-axis and is 5 units from the point A(2, 4). Find the possible coordinates of P.", "Let P be (x, 0). PA² = (x − 2)² + 4² = 25\n(x − 2)² = 9, so x − 2 = 3 or x − 2 = −3\nx = 5 or x = −1.\nP is (5, 0) or (−1, 0).", "½ P taken as (x, 0) | ½ Correct equation (x − 2)² + 16 = 25 | 1 Both points (5, 0) and (−1, 0)"),
    q("Write the quadrant or axis on which each point lies: A(−3, −8), B(0, 5), C(7, −2), D(−6, 0).", "A(−3, −8): Quadrant III\nB(0, 5): y-axis\nC(7, −2): Quadrant IV\nD(−6, 0): x-axis", "½ A in Quadrant III | ½ B on the y-axis | ½ C in Quadrant IV | ½ D on the x-axis"),
    q("Is the point D(−5, 6) inside, on or outside the circle with centre at the origin and radius √65 units? Justify.", "OD = √((−5)² + 6²) = √(25 + 36) = √61.\n√61 < √65, so the distance of D from the centre is less than the radius.\nD lies inside the circle.", "1 OD = √61 | ½ Compares √61 with √65 | ½ D lies inside the circle"),
  ],
  three: [
    q("Without plotting, check whether the points M(−3, −4), A(0, 0) and G(6, 8) lie on the same straight line.", "MA = √((−3)² + (−4)²) = √25 = 5\nAG = √(6² + 8²) = √100 = 10\nMG = √((6 + 3)² + (8 + 4)²) = √(81 + 144) = √225 = 15\nMA + AG = 5 + 10 = 15 = MG.\nSo M, A and G lie on the same straight line.", "½ MA = 5 | ½ AG = 10 | 1 MG = 15 | 1 MA + AG = MG, so the points are on one line"),
    q("Show that the points A(1, 1), B(4, 5) and C(8, 2) are the vertices of a right-angled isosceles triangle.", "AB² = 3² + 4² = 25\nBC² = 4² + (−3)² = 25\nCA² = 7² + 1² = 50\nAB = BC = 5, so the triangle is isosceles.\nAB² + BC² = 50 = CA², so by the converse of the Baudhāyana–Pythagoras theorem ∠B = 90°.\nHence ABC is a right-angled isosceles triangle.", "1½ AB² = 25, BC² = 25, CA² = 50 | ½ AB = BC, so isosceles | 1 AB² + BC² = CA², so right-angled at B"),
    q("The points P and Q divide the segment joining A(4, 7) and B(16, −2) into three equal parts, with P nearer to A. Find the coordinates of P and Q.", "From A to B, x changes by 12 and y changes by −9.\nOne third of the change is 4 in x and −3 in y.\nP = (4 + 4, 7 − 3) = (8, 4)\nQ = (8 + 4, 4 − 3) = (12, 1)\nCheck: Q + (4, −3) = (16, −2) = B.", "1 Finds one third of the change: 4 and −3 (or sets up midpoint equations) | 1 P(8, 4) | 1 Q(12, 1)"),
    q("Find the point on the y-axis which is equidistant from A(5, −2) and B(−3, 2).", "Let the point be P(0, y).\nPA² = PB²\n25 + (y + 2)² = 9 + (y − 2)²\n25 + y² + 4y + 4 = 9 + y² − 4y + 4\n8y = −16, so y = −2.\nThe point is (0, −2).", "½ Point taken as (0, y) | 1 Correct equation PA² = PB² | 1 Simplifies to 8y = −16 | ½ Point (0, −2)"),
    q("The points A(1, −8), B(−4, 7) and C(−7, −4) are given. Show that they lie on a circle with centre at the origin, and find its radius.", "OA² = 1 + 64 = 65\nOB² = 16 + 49 = 65\nOC² = 49 + 16 = 65\nOA = OB = OC = √65, so A, B and C are all at the same distance from O.\nThey lie on a circle with centre O and radius √65 units.", "1½ OA², OB², OC² each found as 65 | 1 Equal distances from O, so the points are on a circle with centre O | ½ Radius √65 units"),
  ],
  five: [
    q("The vertices of a quadrilateral are A(−2, −1), B(1, 3), C(5, 6) and D(2, 2).\n(i) Find the lengths of all four sides.\n(ii) Find the lengths of the diagonals.\n(iii) What special type of quadrilateral is ABCD? Give reasons.", "(i) AB = √(3² + 4²) = 5\nBC = √(4² + 3²) = 5\nCD = √((−3)² + (−4)²) = 5\nDA = √((−4)² + (−3)²) = 5\n(ii) AC = √(7² + 7²) = √98 = 7√2\nBD = √(1² + (−1)²) = √2\n(iii) All four sides are equal but the diagonals are not equal, so ABCD is a rhombus that is not a square.", "2 All four sides found as 5 units (½ each) | 1 AC = 7√2 units | 1 BD = √2 units | 1 Rhombus, because the sides are equal and the diagonals are unequal"),
    q("The midpoints of the sides BC, CA and AB of △ABC are D(5, 1), E(6, 5) and F(0, 3) respectively. Find the coordinates of A, B and C.", "Let A, B, C be (x₁, y₁), (x₂, y₂), (x₃, y₃).\nx₂ + x₃ = 10, x₃ + x₁ = 12, x₁ + x₂ = 0. Adding: 2(x₁ + x₂ + x₃) = 22, so the sum is 11.\nx₁ = 11 − 10 = 1, x₂ = 11 − 12 = −1, x₃ = 11 − 0 = 11.\ny₂ + y₃ = 2, y₃ + y₁ = 10, y₁ + y₂ = 6. Adding: the sum is 9.\ny₁ = 9 − 2 = 7, y₂ = 9 − 10 = −1, y₃ = 9 − 6 = 3.\nA(1, 7), B(−1, −1), C(11, 3).", "1 Correct equations for the x-coordinates | 1 Correct equations for the y-coordinates | 1 A(1, 7) | 1 B(−1, −1) | 1 C(11, 3)"),
    q("A computer screen is 800 pixels wide and 600 pixels high, with the origin at its bottom-left corner. A circular icon of radius 80 pixels has its centre at A(100, 150). Another circular icon of radius 100 pixels has its centre at B(250, 230).\n(i) Does any part of either icon lie outside the screen?\n(ii) Find the distance AB.\n(iii) Do the two icons overlap? Justify.", "(i) Icon A covers x from 100 − 80 = 20 to 180 and y from 150 − 80 = 70 to 230. Icon B covers x from 250 − 100 = 150 to 350 and y from 230 − 100 = 130 to 330. All of these are between 0 and 800 (for x) and 0 and 600 (for y), so no part of either icon is outside the screen.\n(ii) AB = √((250 − 100)² + (230 − 150)²) = √(22500 + 6400) = √28900 = 170 pixels.\n(iii) Sum of the radii = 80 + 100 = 180 pixels. AB = 170 < 180, so the icons overlap.", "1 Extent of icon A (20 to 180 and 70 to 230) | 1 Extent of icon B, and concludes both are fully on the screen | 1 Correct substitution in the distance formula | 1 AB = 170 pixels | 1 170 < 180, so the icons overlap"),
  ],
  cases: [
    caseStudy("City on a grid", "A town planner marks places on a grid with the Clock Tower at the origin O(0, 0). One unit on the grid is 1 km, the x-axis points East and the y-axis points North. The school is at S(3, 4), the hospital is at H(−5, 12) and the library is at L(3, −2).",
      ["In which quadrant is the hospital?", "H(−5, 12) has x negative and y positive, so it is in Quadrant II."],
      ["How far is the school from the library?", "Both have x = 3, so the distance is 4 − (−2) = 6 km."],
      ["Which is farther from the Clock Tower, the school or the hospital, and by how much?", "OS = √(3² + 4²) = 5 km\nOH = √((−5)² + 12²) = √169 = 13 km\nThe hospital is farther, by 8 km.", "½ OS = 5 km | 1 OH = 13 km | ½ Hospital is farther by 8 km"],
      ["A bus stop is to be built exactly halfway between the school and the hospital. Find its coordinates and its distance from the x-axis.", "Midpoint = ((3 − 5)/2, (4 + 12)/2) = (−1, 8).\nIts distance from the x-axis is 8 km.", "1½ Midpoint (−1, 8) with working | ½ 8 km from the x-axis"]),
    caseStudy("Rangoli on dots", "For Onam, Meera draws a design on dotted paper. She joins the dots P(−3, 2), Q(3, 2), R(3, −2) and S(−3, −2) in order, taking the centre of the paper as the origin. The dots are 1 cm apart.",
      ["Which point is the mirror image of P in the y-axis?", "Q(3, 2)."],
      ["What is the length of side QR?", "QR = 2 − (−2) = 4 cm."],
      ["Find the length of the diagonal PR in simplest form.", "PR = √((3 + 3)² + (−2 − 2)²) = √(36 + 16) = √52 = 2√13 cm.", "1 Correct substitution in the distance formula | 1 PR = √52 = 2√13 cm"],
      ["Show that the diagonals PR and QS meet at the origin and bisect each other.", "Midpoint of PR = ((−3 + 3)/2, (2 − 2)/2) = (0, 0).\nMidpoint of QS = ((3 − 3)/2, (2 − 2)/2) = (0, 0).\nBoth midpoints are the origin, so the diagonals bisect each other there.", "½ Midpoint of PR is (0, 0) | ½ Midpoint of QS is (0, 0) | 1 Same midpoint, so they bisect each other at the origin"]),
  ],
};
