import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 7, Coordinate Geometry. */
export const ch07: BankChapter = {
  match: /coordinate/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The distance of the point (−6, 8) from the origin is", "10", "14", "2", "100", "√(36 + 64) = 10."),
    mcq("The midpoint of the segment joining (4, −3) and (−2, 7) is", "(1, 2)", "(3, −5)", "(2, 4)", "(1, 5)", "((4 − 2)/2, (−3 + 7)/2) = (1, 2)."),
    mcq("The distance between (2, 3) and (4, 1) is", "2√2", "4", "8", "2", "√(2² + 2²) = √8 = 2√2."),
    mcq("The point that divides the join of (−1, 7) and (4, −3) in the ratio 2 : 3 is", "(1, 3)", "(2, 1)", "(3, 1)", "(1, 1)", "((8 − 3)/5, (−6 + 21)/5) = (1, 3)."),
    mcq("The distance of the point (5, −7) from the x-axis is", "7 units", "5 units", "−7 units", "√74 units", "The distance from the x-axis is the size of the y-coordinate."),
    mcq("The end A of a diameter AB of a circle is (1, 4) and the centre is (2, −3). Then B is", "(3, −10)", "(1.5, 0.5)", "(3, −7)", "(0, 11)", "The centre is the midpoint: B = (2 × 2 − 1, 2 × (−3) − 4) = (3, −10)."),
    mcq("The point on the x-axis equidistant from (2, −5) and (−2, 9) is", "(−7, 0)", "(7, 0)", "(0, −7)", "(−5, 0)", "(x − 2)² + 25 = (x + 2)² + 81 gives −8x = 56, so x = −7."),
    mcq("In what ratio does the y-axis divide the join of (−4, 2) and (8, 5)?", "1 : 2", "2 : 1", "1 : 3", "2 : 5", "(8k − 4)/(k + 1) = 0 gives k = 1/2."),
    mcq("The triangle with vertices (0, 0), (3, 0) and (0, 4) is", "right-angled", "equilateral", "isosceles", "obtuse-angled", "Its sides are 3, 4 and 5, and 3² + 4² = 5²."),
    mcq("Three vertices of a parallelogram ABCD are A(1, 2), B(4, 3) and C(6, 6). The vertex D is", "(3, 5)", "(9, 7)", "(−1, −1)", "(5, 3)", "The diagonals bisect each other: D = (1 + 6 − 4, 2 + 6 − 3) = (3, 5)."),
  ],
  ar: [
    ar("The points (0, 5), (0, −3) and (0, 1) lie on one straight line.", "Every point on the y-axis has its x-coordinate equal to 0.", 0, "All three points have x-coordinate 0, so all lie on the y-axis."),
    ar("The distance of the point (3, 4) from the origin is 5 units.", "The distance of a point (x, y) from the origin is √(x + y).", 2, "√(9 + 16) = 5. The correct formula is √(x² + y²), so the reason is false."),
  ],
  two: [
    q("Find the values of y for which the distance between P(2, −3) and Q(10, y) is 10 units.", "64 + (y + 3)² = 100, so y + 3 = ±6\ny = 3 or y = −9", "1 Equation | 1 3 and −9"),
    q("Find a relation between x and y such that (x, y) is equidistant from (7, 1) and (3, 5).", "(x − 7)² + (y − 1)² = (x − 3)² + (y − 5)²\nThis simplifies to x − y = 2", "1 Equation | 1 x − y = 2"),
    q("If the points A(6, 1), B(8, 2), C(9, 4) and D(p, 3) are the vertices of a parallelogram in order, find p.", "Midpoint of AC = midpoint of BD\n(6 + 9)/2 = (8 + p)/2, so p = 7", "1 Midpoints equal | 1 p = 7"),
    q("Find the ratio in which the x-axis divides the join of (1, −5) and (−4, 5). Also find the point of division.", "(5k − 5)/(k + 1) = 0, so k = 1 and the ratio is 1 : 1\nPoint = (−3/2, 0)", "1 1 : 1 | 1 (−3/2, 0)"),
    q("Point P divides the join of A(2, 1) and B(5, −8) so that AP/AB = 1/3. If P lies on 2x − y + k = 0, find k.", "AP : PB = 1 : 2, so P = ((5 + 4)/3, (−8 + 2)/3) = (3, −2)\n6 + 2 + k = 0, so k = −8", "1 P(3, −2) | 1 k = −8"),
  ],
  three: [
    q("Show that the points (1, 7), (4, 2), (−1, −1) and (−4, 4) are the vertices of a square.", "Let them be A, B, C, D in order.\nAB = BC = CD = DA = √34\nAC = √(4 + 64) = √68 and BD = √(64 + 4) = √68\nAll sides are equal and the diagonals are equal, so ABCD is a square.", "1 Four equal sides √34 | 1 Diagonals √68 | 1 Square, with reason"),
    q("Find the coordinates of the points of trisection of the segment joining A(2, −2) and B(−7, 4).", "P divides AB in the ratio 1 : 2: P = ((−7 + 4)/3, (4 − 4)/3) = (−1, 0)\nQ divides AB in the ratio 2 : 1: Q = ((−14 + 2)/3, (8 − 2)/3) = (−4, 2)", "1 Ratios 1 : 2 and 2 : 1 | 1 (−1, 0) | 1 (−4, 2)"),
    q("In what ratio does the point (−4, 6) divide the join of A(−6, 10) and B(3, −8)?", "Let the ratio be k : 1.\n(3k − 6)/(k + 1) = −4, so 7k = 2 and k = 2/7\nCheck: y = (−8 × 2 + 10 × 7)/9 = 54/9 = 6\nRatio = 2 : 7", "1 Equation | 1 Ratio 2 : 7 | 1 Checks the y-coordinate"),
    q("The vertices of △ABC are A(4, 2), B(6, 5) and C(1, 4). The median from A meets BC at D. Find D and the point P on AD such that AP : PD = 2 : 1.", "D = ((6 + 1)/2, (5 + 4)/2) = (7/2, 9/2)\nP = ((2 × 7/2 + 4)/3, (2 × 9/2 + 2)/3)\n= (11/3, 11/3)", "1 D(7/2, 9/2) | 1 Section formula with 2 : 1 | 1 (11/3, 11/3)"),
    q("If Q(0, 1) is equidistant from P(5, −3) and R(x, 6), find x. Also find QR and PR for the positive value of x.", "25 + 16 = x² + 25, so x = ±4\nQR = √41\nFor x = 4, PR = √(1 + 81) = √82", "1 x = ±4 | 1 QR = √41 | 1 PR = √82"),
  ],
  five: [
    q("A(3, 0), B(4, 5), C(−1, 4) and D(−2, −1) are the vertices of a quadrilateral, in order.\n(i) Show that it is a rhombus.\n(ii) Is it a square? Give a reason.\n(iii) Find its area.", "(i) AB = √(1 + 25) = √26, BC = √(25 + 1) = √26, CD = √(1 + 25) = √26, DA = √(25 + 1) = √26. All sides are equal, so it is a rhombus.\n(ii) AC = √(16 + 16) = 4√2 and BD = √(36 + 36) = 6√2. The diagonals are not equal, so it is not a square.\n(iii) Area = ½ × 4√2 × 6√2 = 24 square units", "1½ Four equal sides | ½ Rhombus | 1½ Diagonals 4√2 and 6√2 | ½ Not a square | 1 24 square units"),
    q("Find the coordinates of the points that divide the join of A(−2, 2) and B(2, 8) into four equal parts. Show that the middle one is equidistant from A and B.", "Let the points be P, Q, R in order.\nQ is the midpoint of AB: Q = (0, 5)\nP is the midpoint of AQ: P = (−1, 7/2)\nR is the midpoint of QB: R = (1, 13/2)\nQA = √(4 + 9) = √13 and QB = √(4 + 9) = √13, so Q is equidistant.", "1 Q(0, 5) | 1 P(−1, 7/2) | 1 R(1, 13/2) | 2 QA = QB = √13"),
    q("The centre of a circle is O(2a, a − 7) and it passes through the point (11, −9). Its diameter is 10√2 units.\n(i) Find the values of a.\n(ii) Find the centre for each value.\n(iii) For the larger value of a, find the other end of the diameter through (11, −9).", "(i) Radius = 5√2, so (11 − 2a)² + (−9 − a + 7)² = 50\n121 − 44a + 4a² + a² + 4a + 4 = 50\n5a² − 40a + 75 = 0, so a² − 8a + 15 = 0 and a = 3 or 5\n(ii) a = 3: (6, −4); a = 5: (10, −2)\n(iii) Other end = (20 − 11, −4 + 9) = (9, 5)", "1 Equation with radius 5√2 | 1 a² − 8a + 15 = 0 | 1 a = 3 or 5 | 1 Two centres | 1 (9, 5)"),
  ],
  cases: [
    caseStudy("Planting flags", "A sports field is marked as a grid with 1 unit = 1 m. Asha plants a green flag at G(2, 25) and Bala plants a red flag at R(8, 20). Chetan has to plant a blue flag exactly halfway between the two.",
      ["Which formula gives the position of the blue flag?", "The midpoint formula (section formula with ratio 1 : 1)"],
      ["Find the position of the blue flag.", "((2 + 8)/2, (25 + 20)/2) = (5, 22.5)"],
      ["Find the distance between the green and red flags.", "√(6² + 5²)\n= √61 m (about 7.8 m)", "1 Formula with values | 1 √61 m"],
      ["Another flag is to be placed on GR so that its distance from G is one-fourth of GR. Find its position.", "Ratio 1 : 3\n((8 + 6)/4, (20 + 75)/4) = (3.5, 23.75)", "1 Ratio 1 : 3 | 1 (3.5, 23.75)"]),
    caseStudy("Three villages", "On a map the villages A, B and C are at A(1, 1), B(7, 1) and C(4, 5), where 1 unit is 1 km. A health centre is to be built at a point on the straight road AB.",
      ["What is the distance AB?", "6 km"],
      ["Find the midpoint of AB.", "(4, 1)"],
      ["Show that village C is equally far from A and B.", "CA = √(9 + 16) = 5 km\nCB = √(9 + 16) = 5 km, so they are equal.", "1 CA = 5 km | 1 CB = 5 km"],
      ["The health centre is at the midpoint of AB. How far is it from C? What is the area of the triangle ABC?", "Distance from (4, 1) to (4, 5) = 4 km\nArea = ½ × 6 × 4 = 12 km²", "1 4 km | 1 12 km²"]),
  ],
};
