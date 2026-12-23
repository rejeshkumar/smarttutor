import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 3, Pair of Linear Equations in Two Variables. */
export const ch03: BankChapter = {
  match: /linear equation/i,
  stretch: { mcq: [6, 9], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The pair x + 2y = 4 and 2x + 4y = 12 has", "no solution", "one solution", "two solutions", "infinitely many solutions", "1/2 = 2/4 but 4/12 is different, so the lines are parallel."),
    mcq("If x + y = 10 and x − y = 4, then x and y are", "7 and 3", "3 and 7", "6 and 4", "8 and 2", "Adding gives 2x = 14, so x = 7 and y = 3."),
    mcq("The lines 3x + 2y = 5 and 2x − 3y = 7 are", "intersecting at one point", "parallel", "coincident", "both parallel to the x-axis", "3/2 ≠ 2/(−3), so they meet at exactly one point."),
    mcq("For what value of k do 2x + 3y = 7 and 4x + ky = 14 represent the same line?", "6", "3", "12", "−6", "2/4 = 3/k = 7/14 gives k = 6."),
    mcq("The line 3x + 4y = 12 cuts the y-axis at", "(0, 3)", "(4, 0)", "(3, 0)", "(0, 4)", "Put x = 0: 4y = 12, so y = 3."),
    mcq("If 99x + 101y = 499 and 101x + 99y = 501, then x + y is", "5", "1", "4", "10", "Adding: 200(x + y) = 1000, so x + y = 5."),
    mcq("A pair of linear equations with at least one solution is called", "consistent", "inconsistent", "parallel", "linear", "A consistent pair has one solution or infinitely many."),
    mcq("The sum of two numbers is 25 and one is 7 more than the other. The larger number is", "16", "9", "18", "14", "x + y = 25 and x − y = 7 give 2x = 32, so x = 16."),
    mcq("The pair kx − y = 2 and 6x − 2y = 3 has a unique solution when", "k ≠ 3", "k = 3", "k ≠ 0", "k = 0", "k/6 ≠ (−1)/(−2) gives k ≠ 3."),
    mcq("5 pencils and 7 pens cost ₹ 50. If a pencil costs ₹ x and a pen ₹ y, the equation is", "5x + 7y = 50", "7x + 5y = 50", "12xy = 50", "x + y = 50", "Cost of pencils + cost of pens = total cost."),
  ],
  ar: [
    ar("The pair 2x + 3y = 5 and 4x + 6y = 10 has infinitely many solutions.", "If a₁/a₂ = b₁/b₂ = c₁/c₂, the two lines coincide.", 0, "All three ratios are 1/2, so both equations give the same line."),
    ar("The equation x + y = 5 has infinitely many solutions.", "Every pair of linear equations in two variables has infinitely many solutions.", 2, "Any value of x gives a value of y in one equation. A pair of equations may have one solution, none or infinitely many, so the reason is false."),
  ],
  two: [
    q("Solve: 2x + y = 7 and 3x − y = 8.", "Adding: 5x = 15, so x = 3\ny = 7 − 6 = 1", "1 x = 3 | 1 y = 1"),
    q("Without solving, find whether 5x − 4y + 8 = 0 and 7x + 6y − 9 = 0 intersect, are parallel or coincide.", "5/7 and −4/6 are not equal.\nSo the lines intersect at one point.", "1 Compares the ratios | 1 Intersect at one point"),
    q("Find k for which the pair 3x + y = 1 and (2k − 1)x + (k − 1)y = 2k + 1 has no solution.", "3/(2k − 1) = 1/(k − 1), so 3k − 3 = 2k − 1 and k = 2\nThen 1/(2k + 1) = 1/5 is different from 1/(k − 1) = 1, so there is no solution for k = 2.", "1 k = 2 | 1 Checks the third ratio"),
    q("Two angles are supplementary. The larger is 18° more than the smaller. Find them.", "x + y = 180 and x − y = 18\n2x = 198, so x = 99° and y = 81°", "1 Two equations | 1 99° and 81°"),
    q("Solve for x and y: 217x + 131y = 913 and 131x + 217y = 827.", "Adding: 348(x + y) = 1740, so x + y = 5\nSubtracting: 86(x − y) = 86, so x − y = 1\nx = 3, y = 2", "1 x + y = 5 and x − y = 1 | 1 x = 3, y = 2"),
  ],
  three: [
    q("Solve by elimination: 3x + 4y = 10 and 2x − 2y = 2.", "Multiply the second by 2: 4x − 4y = 4\nAdding: 7x = 14, so x = 2\nThen 6 + 4y = 10, so y = 1", "1 Makes a pair of coefficients equal | 1 x = 2 | 1 y = 1"),
    q("Five years ago Nuri was three times as old as Sonu. Ten years from now Nuri will be twice as old as Sonu. Find their present ages.", "Let Nuri be x years and Sonu y years old.\nx − 5 = 3(y − 5), so x − 3y = −10\nx + 10 = 2(y + 10), so x − 2y = 10\nSubtracting: y = 20, x = 50\nNuri is 50 and Sonu is 20.", "1 First equation | 1 Second equation | 1 50 and 20"),
    q("The sum of the digits of a two-digit number is 9. Nine times the number is twice the number formed by reversing the digits. Find the number.", "Let the tens digit be x and the units digit y.\nx + y = 9\n9(10x + y) = 2(10y + x), so 88x = 11y and y = 8x\n9x = 9, so x = 1, y = 8. The number is 18.", "1 x + y = 9 | 1 y = 8x | 1 18"),
    q("A fraction becomes 1/3 when 1 is subtracted from the numerator and 1/4 when 8 is added to the denominator. Find the fraction.", "Let it be x/y.\n(x − 1)/y = 1/3 gives 3x − y = 3\nx/(y + 8) = 1/4 gives 4x − y = 8\nSubtracting: x = 5, y = 12. The fraction is 5/12.", "1 First equation | 1 Second equation | 1 5/12"),
    q("A train covered a certain distance at a uniform speed. If it had been 10 km/h faster it would have taken 2 hours less. If it had been 10 km/h slower it would have taken 3 hours more. Find the distance.", "Let the speed be x km/h and the time y hours, so the distance is xy km.\n(x + 10)(y − 2) = xy gives −2x + 10y = 20\n(x − 10)(y + 3) = xy gives 3x − 10y = 30\nAdding: x = 50, and then y = 12\nDistance = 50 × 12 = 600 km", "1 First equation | 1 Second equation | 1 600 km"),
  ],
  five: [
    q("Solve graphically: x + y = 5 and 2x − y = 4. Write two points of each line, give the solution, and find the area of the triangle formed by the two lines and the x-axis.", "x + y = 5 passes through (0, 5) and (5, 0).\n2x − y = 4 passes through (0, −4) and (2, 0).\nThe lines meet at (3, 2), so x = 3, y = 2.\nThe triangle has corners (2, 0), (5, 0) and (3, 2).\nArea = ½ × 3 × 2 = 3 square units", "1 Points and line of the first equation | 1 Points and line of the second equation | 1 Solution (3, 2) | 1 Corners of the triangle | 1 3 square units"),
    q("Places A and B are 100 km apart on a highway. One car starts from A and another from B at the same time. If they travel in the same direction, from A towards B, they meet in 5 hours. If they travel towards each other, they meet in 1 hour. Find the speeds of the two cars.\nIf both cars slow down by 10 km/h, after how long will they meet when travelling towards each other?", "Let the speeds of the cars from A and B be x and y km/h.\nSame direction: 5x − 5y = 100, so x − y = 20\nTowards each other: x + y = 100\nAdding: 2x = 120, so x = 60 and y = 40\nNew speeds 50 and 30 km/h: time = 100/80 = 1.25 hours, which is 1 hour 15 minutes", "1 x − y = 20 | 1 x + y = 100 | 1 60 km/h | 1 40 km/h | 1 1 hour 15 minutes"),
    q("The area of a rectangle falls by 9 square units if its length is reduced by 5 units and its breadth is increased by 3 units. If the length is increased by 3 units and the breadth by 2 units, the area increases by 67 square units. Find the length and the breadth.", "Let the length be x and the breadth y.\n(x − 5)(y + 3) = xy − 9 gives 3x − 5y = 6\n(x + 3)(y + 2) = xy + 67 gives 2x + 3y = 61\nMultiply the first by 3 and the second by 5 and add: 19x = 323, so x = 17\ny = (61 − 34)/3 = 9\nLength 17 units, breadth 9 units", "1½ 3x − 5y = 6 | 1½ 2x + 3y = 61 | 1 x = 17 | 1 y = 9"),
  ],
  cases: [
    caseStudy("Fair tickets", "At a school fair a ticket for a child costs ₹ x and for an adult ₹ y. The Rao family buys 3 child tickets and 2 adult tickets for ₹ 190. The Khan family buys 2 child tickets and 4 adult tickets for ₹ 260.",
      ["Write the equation for the Rao family.", "3x + 2y = 190"],
      ["Write the equation for the Khan family in its simplest form.", "2x + 4y = 260, or x + 2y = 130"],
      ["Find the cost of each ticket.", "Subtracting x + 2y = 130 from 3x + 2y = 190: 2x = 60, so x = 30\ny = 50. Child ₹ 30, adult ₹ 50", "1 x = 30 | 1 y = 50"],
      ["A child ticket is ₹ 30 and an adult ticket ₹ 50. In one hour 100 tickets were sold for ₹ 3800. How many were child tickets?", "a + b = 100 and 30a + 50b = 3800\n30a + 50(100 − a) = 3800, so 20a = 1200 and a = 60", "1 Equations | 1 60 child tickets"]),
    caseStudy("Two taxi companies", "Taxi company P charges a fixed ₹ 50 and ₹ 15 for each km. Company Q charges a fixed ₹ 80 and ₹ 12 for each km. Let the distance be x km and the fare ₹ y.",
      ["Write the equation for the fare of company P.", "y = 15x + 50"],
      ["Find the fare of company Q for 5 km.", "80 + 12 × 5 = ₹ 140"],
      ["For what distance do both companies charge the same? What is this fare?", "15x + 50 = 12x + 80, so 3x = 30 and x = 10 km\nFare = 150 + 50 = ₹ 200", "1 10 km | 1 ₹ 200"],
      ["Which company is cheaper for 20 km, and by how much?", "P: 15 × 20 + 50 = ₹ 350; Q: 12 × 20 + 80 = ₹ 320\nQ is cheaper by ₹ 30.", "1 Both fares | 1 Q, by ₹ 30"]),
  ],
};
