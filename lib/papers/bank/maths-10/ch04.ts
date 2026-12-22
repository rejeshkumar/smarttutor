import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 4, Quadratic Equations. */
export const ch04: BankChapter = {
  match: /quadratic/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The roots of x² − 5x + 6 = 0 are", "2 and 3", "−2 and −3", "1 and 6", "−1 and 6", "x² − 5x + 6 = (x − 2)(x − 3)."),
    mcq("The discriminant of 2x² − 4x + 3 = 0 is", "−8", "8", "40", "−40", "b² − 4ac = 16 − 24 = −8."),
    mcq("Which of these is a quadratic equation?", "x² + 3x = 5", "x(x + 1) = x² + 4", "x³ − x = 2", "2x + 7 = 0", "In x(x + 1) = x² + 4 the x² terms cancel, so only x² + 3x = 5 has degree 2."),
    mcq("If the discriminant of a quadratic equation is zero, its roots are", "real and equal", "real and different", "not real", "always zero", "With b² − 4ac = 0 both roots are −b/(2a)."),
    mcq("If x = 2 is a root of x² + kx − 10 = 0, then k is", "3", "−3", "7", "−7", "4 + 2k − 10 = 0 gives k = 3."),
    mcq("The roots of x² − 9 = 0 are", "3 and −3", "3 only", "9 and −9", "−3 only", "x² = 9 gives x = ±3."),
    mcq("For which value of k does x² + 6x + k = 0 have equal roots?", "9", "36", "−9", "3", "36 − 4k = 0 gives k = 9."),
    mcq("The equation kx² − 6x + 1 = 0 (k ≠ 0) has real roots when", "k ≤ 9", "k ≥ 9", "k = 36", "k > 9", "36 − 4k ≥ 0 gives k ≤ 9."),
    mcq("The product of two consecutive positive integers is 132. The smaller one is", "11", "12", "10", "13", "x(x + 1) = 132 gives x² + x − 132 = (x − 11)(x + 12) = 0."),
    mcq("If one root of 5x² + 13x + k = 0 is the reciprocal of the other, then k is", "5", "−5", "13", "1/5", "The product of the roots is k/5 = 1, so k = 5."),
  ],
  ar: [
    ar("The equation x² + x + 1 = 0 has no real roots.", "A quadratic equation has no real roots when its discriminant is negative.", 0, "The discriminant is 1 − 4 = −3, which is negative."),
    ar("The equation 4x² − 12x + 9 = 0 has two different real roots.", "The discriminant of 4x² − 12x + 9 = 0 is zero.", 3, "The discriminant is 144 − 144 = 0, so the roots are equal, not different."),
  ],
  two: [
    q("Solve by factorisation: 2x² + x − 6 = 0.", "2x² + 4x − 3x − 6 = (x + 2)(2x − 3) = 0\nx = −2 or x = 3/2", "1 Factors | 1 −2 and 3/2"),
    q("Find the nature of the roots of 3x² − 4√3x + 4 = 0. If they are real, find them.", "D = 48 − 48 = 0, so the roots are real and equal.\nx = 4√3/6 = 2/√3 (twice)", "1 D = 0, real and equal | 1 2/√3"),
    q("Find the values of k for which 2x² + kx + 3 = 0 has equal roots.", "k² − 24 = 0\nk = ±2√6", "1 k² − 24 = 0 | 1 k = ±2√6"),
    q("The sum of a number and its reciprocal is 5/2. Find the number.", "x + 1/x = 5/2 gives 2x² − 5x + 2 = 0\n(2x − 1)(x − 2) = 0, so the number is 2 or 1/2.", "1 2x² − 5x + 2 = 0 | 1 2 or 1/2"),
    q("Solve for x: x² − (√3 + 1)x + √3 = 0.", "x² − √3x − x + √3 = (x − √3)(x − 1) = 0\nx = √3 or x = 1", "1 Factors | 1 √3 and 1"),
  ],
  three: [
    q("Solve using the quadratic formula: 2x² − 7x + 3 = 0.", "D = 49 − 24 = 25\nx = (7 ± 5)/4\nx = 3 or x = 1/2", "1 D = 25 | 1 Formula with values | 1 3 and 1/2"),
    q("The length of a rectangular plot is 1 m more than twice its breadth. Its area is 528 m². Find its length and breadth.", "Let the breadth be x m. Then x(2x + 1) = 528\n2x² + x − 528 = 0, so (x − 16)(2x + 33) = 0\nx = 16 (a breadth cannot be negative)\nBreadth 16 m, length 33 m", "1 2x² + x − 528 = 0 | 1 x = 16 | 1 16 m and 33 m"),
    q("Find two consecutive odd positive integers whose squares add up to 290.", "x² + (x + 2)² = 290\n2x² + 4x − 286 = 0, so x² + 2x − 143 = 0\n(x + 13)(x − 11) = 0, so x = 11\nThe integers are 11 and 13.", "1 Equation | 1 x² + 2x − 143 = 0 solved | 1 11 and 13"),
    q("Solve for x: 1/(x + 4) − 1/(x − 7) = 11/30, x ≠ −4, 7.", "(x − 7 − x − 4)/((x + 4)(x − 7)) = 11/30\n−11/(x² − 3x − 28) = 11/30, so x² − 3x − 28 = −30\nx² − 3x + 2 = 0, so x = 1 or x = 2", "1 Combines the fractions | 1 x² − 3x + 2 = 0 | 1 1 and 2"),
    q("If −5 is a root of 2x² + px − 15 = 0 and p(x² + x) + k = 0 has equal roots, find p and k.", "2 × 25 − 5p − 15 = 0, so p = 7\n7x² + 7x + k = 0 has D = 49 − 28k = 0\nk = 7/4", "1 p = 7 | 1 49 − 28k = 0 | 1 k = 7/4"),
  ],
  five: [
    q("A train travels 360 km at a uniform speed. If the speed had been 5 km/h more, it would have taken 1 hour less. Find the speed of the train.", "Let the speed be x km/h.\n360/x − 360/(x + 5) = 1\n360 × 5 = x(x + 5), so x² + 5x − 1800 = 0\n(x + 45)(x − 40) = 0\nx = 40, as the speed cannot be negative. The speed is 40 km/h.", "1½ Equation | 1½ x² + 5x − 1800 = 0 | 1 Factors | 1 40 km/h"),
    q("The diagonal of a rectangular field is 60 m more than its shorter side. The longer side is 30 m more than the shorter side. Find the sides and the area of the field.", "Let the shorter side be x m. Then x² + (x + 30)² = (x + 60)²\nx² − 60x − 2700 = 0\n(x − 90)(x + 30) = 0, so x = 90\nSides: 90 m and 120 m\nArea = 90 × 120 = 10,800 m²", "1 Equation | 1 x² − 60x − 2700 = 0 | 1 x = 90 | 1 90 m and 120 m | 1 10,800 m²"),
    q("Two water taps together can fill a tank in 9 3/8 hours. The tap of larger diameter takes 10 hours less than the smaller one to fill the tank separately. Find the time in which each tap can fill it alone.", "Let the smaller tap take x hours; the larger takes x − 10 hours.\n1/x + 1/(x − 10) = 8/75\n75(2x − 10) = 8x(x − 10), so 4x² − 115x + 375 = 0\n(x − 25)(4x − 15) = 0, so x = 25 or 15/4\nx = 15/4 makes x − 10 negative, so x = 25.\nSmaller tap 25 hours, larger tap 15 hours", "1 Equation | 1½ 4x² − 115x + 375 = 0 | 1 x = 25 or 15/4 | ½ Rejects 15/4 | 1 25 hours and 15 hours"),
  ],
  cases: [
    caseStudy("The school garden", "Students are given a rectangular plot 20 m long and 14 m wide. They want a path of the same width x m along all four sides inside the plot, leaving a rectangle of 160 m² in the middle for flowers.",
      ["Write the length of the flower bed in terms of x.", "(20 − 2x) m"],
      ["What is the total area of the plot?", "20 × 14 = 280 m²"],
      ["Form a quadratic equation in x and write it in its simplest form.", "(20 − 2x)(14 − 2x) = 160\n4x² − 68x + 120 = 0, or x² − 17x + 30 = 0", "1 (20 − 2x)(14 − 2x) = 160 | 1 x² − 17x + 30 = 0"],
      ["The width satisfies x² − 17x + 30 = 0. Find the width of the path, giving a reason for the value you reject.", "(x − 2)(x − 15) = 0, so x = 2 or 15\nx = 15 is more than half of 14 m, so it is not possible. Width = 2 m", "1 2 and 15 | 1 2 m, with reason"]),
    caseStudy("A ball in the air", "A ball is thrown upwards from the top of a wall. Its height above the ground after t seconds is h = 10 + 15t − 5t² metres.",
      ["From what height was the ball thrown?", "At t = 0, h = 10 m"],
      ["Find its height after 1 second.", "10 + 15 − 5 = 20 m"],
      ["After how many seconds is the ball at a height of 20 m?", "10 + 15t − 5t² = 20 gives t² − 3t + 2 = 0\n(t − 1)(t − 2) = 0, so t = 1 s and t = 2 s", "1 t² − 3t + 2 = 0 | 1 1 s and 2 s"],
      ["Can the ball reach a height of 25 m? Use the discriminant.", "10 + 15t − 5t² = 25 gives t² − 3t + 3 = 0\nD = 9 − 12 = −3 < 0, so it cannot.", "1 t² − 3t + 3 = 0 | 1 D < 0, so no"]),
  ],
};
