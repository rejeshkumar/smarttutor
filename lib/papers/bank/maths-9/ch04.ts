import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 4, Exploring Algebraic Identities. */
export const ch04: BankChapter = {
  match: /identit/i,
  mcq: [
    mcq("The expansion of (3x − 2y)² is", "9x² − 12xy + 4y²", "9x² − 4y²", "9x² + 12xy + 4y²", "9x² − 6xy + 4y²", "(a − b)² = a² − 2ab + b² with a = 3x and b = 2y."),
    mcq("The value of 104 × 96 is", "9984", "10016", "9884", "9996", "(100 + 4)(100 − 4) = 10000 − 16 = 9984."),
    mcq("The factors of x² + 8x + 15 are", "(x + 3)(x + 5)", "(x + 1)(x + 15)", "(x − 3)(x − 5)", "(x + 2)(x + 6)", "3 + 5 = 8 and 3 × 5 = 15."),
    mcq("If a + b = 7 and ab = 12, then a² + b² is", "25", "49", "37", "73", "a² + b² = (a + b)² − 2ab = 49 − 24 = 25."),
    mcq("(x + 2)(x² − 2x + 4) is equal to", "x³ + 8", "x³ − 8", "x³ + 6x + 8", "(x + 2)³", "This is (a + b)(a² − ab + b²) = a³ + b³ with b = 2."),
    mcq("If a + b + c = 0, then a³ + b³ + c³ is equal to", "3abc", "0", "abc", "−3abc", "a³ + b³ + c³ − 3abc = (a + b + c)(…) = 0."),
    mcq("What must be added to 9x² + 24x to make it a perfect square?", "16", "8", "4", "64", "9x² + 24x + 16 = (3x + 4)²."),
    mcq("The coefficient of xy in the expansion of (2x − 3y + z)² is", "−12", "12", "−6", "6", "The term is 2(2x)(−3y) = −12xy."),
    mcq("If x ≠ 3, then (x² − 9)/(x − 3) simplifies to", "x + 3", "x − 3", "x² − 3", "3 − x", "x² − 9 = (x − 3)(x + 3); cancel x − 3."),
    mcq("The area of a rectangle is 25a² − 36b². Its possible length and breadth are", "(5a + 6b) and (5a − 6b)", "(5a − 6b) and (5a − 6b)", "(25a + 36b) and (a − b)", "(5a + 6b) and (5a + 6b)", "Difference of squares: (5a)² − (6b)² = (5a + 6b)(5a − 6b)."),
  ],
  ar: [
    ar("55² can be found as 60 × 50 + 25.", "a² = (a + b)(a − b) + b² for all values of a and b.", 0, "Taking a = 55 and b = 5 in the identity gives 60 × 50 + 5²."),
    ar("(x + 3)² = x² + 9 is an identity.", "An identity is true for all values of the variable.", 3, "At x = 1 the left side is 16 and the right side is 10, so A is false. R is the correct meaning of identity."),
  ],
  two: [
    q("Evaluate 198² using a suitable identity.", "198² = (200 − 2)²\n= 40000 − 800 + 4\n= 39204", "1 Uses (200 − 2)² with the correct expansion | 1 39204"),
    q("Factorise: 49x² + 28xy + 4y².", "= (7x)² + 2(7x)(2y) + (2y)²\n= (7x + 2y)²", "1 Writes in the form a² + 2ab + b² | 1 (7x + 2y)²"),
    q("If x + 1/x = 5, find the value of x² + 1/x².", "(x + 1/x)² = x² + 2 + 1/x²\n25 = x² + 1/x² + 2\nx² + 1/x² = 23", "1 Correct identity for (x + 1/x)² | 1 23"),
    q("Factorise r² − r − 42 by splitting the middle term.", "We need two numbers with sum −1 and product −42: −7 and 6.\nr² − 7r + 6r − 42 = r(r − 7) + 6(r − 7)\n= (r − 7)(r + 6)", "1 Splits −r as −7r + 6r | 1 (r − 7)(r + 6)"),
    q("Without finding the cubes, find the value of (−12)³ + 7³ + 5³.", "−12 + 7 + 5 = 0, so a³ + b³ + c³ = 3abc.\n= 3 × (−12) × 7 × 5 = −1260", "1 Shows that the sum is 0 and uses a³ + b³ + c³ = 3abc | 1 −1260"),
  ],
  three: [
    q("Expand (2x − y + 3z)² using a suitable identity.", "(a + b + c)² = a² + b² + c² + 2ab + 2bc + 2ca with a = 2x, b = −y, c = 3z.\n= 4x² + y² + 9z² + 2(2x)(−y) + 2(−y)(3z) + 2(3z)(2x)\n= 4x² + y² + 9z² − 4xy − 6yz + 12zx", "½ Correct identity | 1 Square terms 4x² + y² + 9z² | 1½ Product terms −4xy, −6yz, +12zx (½ each)"),
    q("If a − b = 4 and ab = 45, find the value of a³ − b³.", "a³ − b³ = (a − b)³ + 3ab(a − b)\n= 64 + 3 × 45 × 4\n= 64 + 540 = 604", "1 Correct identity | 1 Correct substitution | 1 604"),
    q("Factorise: 27x³ − 64y³.", "= (3x)³ − (4y)³\n= (3x − 4y)[(3x)² + (3x)(4y) + (4y)²]\n= (3x − 4y)(9x² + 12xy + 16y²)", "1 Writes as a difference of cubes | 1 Factor (3x − 4y) | 1 Factor (9x² + 12xy + 16y²)"),
    q("Simplify, taking all denominators as non-zero: [(x² + x − 6)/(x² − 6x + 8)] × [(x − 4)/(x + 3)].", "x² + x − 6 = (x + 3)(x − 2)\nx² − 6x + 8 = (x − 2)(x − 4)\nExpression = [(x + 3)(x − 2)/((x − 2)(x − 4))] × [(x − 4)/(x + 3)] = 1", "1 Factorises x² + x − 6 | 1 Factorises x² − 6x + 8 | 1 Cancels common factors to get 1"),
    q("Evaluate 103³ using a suitable identity.", "103³ = (100 + 3)³\n= 100³ + 3(100)²(3) + 3(100)(3)² + 3³\n= 1000000 + 90000 + 2700 + 27\n= 1092727", "1 Uses (a + b)³ with a = 100, b = 3 | 1 Correct terms | 1 1092727"),
  ],
  five: [
    q("A rectangular pool has a breadth 4 m less than its length, and its area is 96 m².\n(i) Taking the length as x metres, form an equation.\n(ii) Factorise it and find the length and breadth.\n(iii) Find the cost of fencing around the pool at ₹150 per metre.", "(i) x(x − 4) = 96, so x² − 4x − 96 = 0.\n(ii) x² − 12x + 8x − 96 = 0\n(x − 12)(x + 8) = 0\nx = 12 or x = −8. A length cannot be negative, so the length is 12 m and the breadth is 8 m.\n(iii) Perimeter = 2(12 + 8) = 40 m. Cost = 40 × 150 = ₹6,000.", "1 x² − 4x − 96 = 0 | 1½ Factorises as (x − 12)(x + 8) | 1 Rejects −8; length 12 m, breadth 8 m | 1½ Perimeter 40 m and cost ₹6,000"),
    q("(i) Prove that a³ + b³ + c³ − 3abc = ½(a + b + c)[(a − b)² + (b − c)² + (c − a)²].\n(ii) Hence find the value of 99³ + 100³ + 101³ − 3 × 99 × 100 × 101.", "(i) (a − b)² + (b − c)² + (c − a)² = 2a² + 2b² + 2c² − 2ab − 2bc − 2ca.\nHalf of this is a² + b² + c² − ab − bc − ca.\nSo the right side = (a + b + c)(a² + b² + c² − ab − bc − ca) = a³ + b³ + c³ − 3abc = left side.\n(ii) a + b + c = 300. (a − b)² + (b − c)² + (c − a)² = 1 + 1 + 4 = 6.\nValue = ½ × 300 × 6 = 900.", "1 Expands the three squares | 1 Takes out ½ to get a² + b² + c² − ab − bc − ca | 1 Uses the identity to reach the left side | 1 Sum 300 and squares 1 + 1 + 4 | 1 900"),
    q("If x + y = 8 and xy = 15, find without finding x and y first:\n(i) x² + y² (ii) (x − y)² (iii) x³ + y³\nThen find x and y (x > y) and check your answer to (iii).", "(i) x² + y² = 64 − 30 = 34\n(ii) (x − y)² = 64 − 60 = 4\n(iii) x³ + y³ = (x + y)³ − 3xy(x + y) = 512 − 360 = 152\nx − y = 2 and x + y = 8 give x = 5, y = 3.\nCheck: 125 + 27 = 152.", "1 34 | 1 4 | 1½ 152 with identity | 1½ x = 5, y = 3 and the check"),
  ],
  cases: [
    caseStudy("Saira's tiles", "Saira has algebra tiles: one square tile of side x units, 9 strips of length x units and width 1 unit, and 20 unit squares. She fits all of them together, without gaps, to make one big rectangle.",
      ["Write the total area of the tiles as an expression in x.", "x² + 9x + 20 square units"],
      ["What is the area if x = 5?", "25 + 45 + 20 = 90 square units"],
      ["Find the length and breadth of the big rectangle in terms of x.", "x² + 9x + 20 = x² + 5x + 4x + 20 = (x + 5)(x + 4)\nLength x + 5 units and breadth x + 4 units.", "1 Splits 9x as 5x + 4x | 1 (x + 5) and (x + 4) units"],
      ["How many more unit squares and strips would make the total area (x + 5)²?", "(x + 5)² = x² + 10x + 25.\nShe has x² + 9x + 20, so she needs 1 more strip and 5 more unit squares.", "1 (x + 5)² = x² + 10x + 25 | 1 1 strip and 5 unit squares"]),
    caseStudy("Quick squares", "In about 750 CE, Śhrīdharāchārya gave a quick way to square numbers: a² = (a + b)(a − b) + b². For example, 55² = 60 × 50 + 25 = 3025. Choosing b well makes one factor a multiple of ten.",
      ["To find 48² this way, what is a good value of b?", "b = 2, because 48 + 2 = 50."],
      ["Use the method to find 48².", "48² = 50 × 46 + 4 = 2304"],
      ["Use the method to find 997².", "997² = (997 + 3)(997 − 3) + 9 = 1000 × 994 + 9 = 994009", "1 1000 × 994 + 9 | 1 994009"],
      ["Prove that a² = (a + b)(a − b) + b² for all a and b.", "(a + b)(a − b) + b² = a² − b² + b² = a², so the two sides are equal for all a and b.", "1 (a + b)(a − b) = a² − b² | 1 Adds b² to get a²"]),
  ],
};
