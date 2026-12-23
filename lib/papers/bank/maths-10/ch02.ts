import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 2, Polynomials. */
export const ch02: BankChapter = {
  match: /polynomial/i,
  stretch: { mcq: [8, 9], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The zeroes of x² − 2x − 8 are", "4 and −2", "−4 and 2", "4 and 2", "−4 and −2", "x² − 2x − 8 = (x − 4)(x + 2)."),
    mcq("The sum of the zeroes of 3x² − 5x + 2 is", "5/3", "−5/3", "2/3", "−2/3", "Sum = −b/a = 5/3."),
    mcq("The product of the zeroes of 2x² + 7x − 4 is", "−2", "2", "−7/2", "4", "Product = c/a = −4/2 = −2."),
    mcq("A quadratic polynomial whose zeroes have sum −3 and product 2 is", "x² + 3x + 2", "x² − 3x + 2", "x² + 3x − 2", "x² − 2x + 3", "The polynomial is x² − (sum)x + product = x² + 3x + 2."),
    mcq("The graph of y = p(x) cuts the x-axis at 3 points and touches it nowhere else. The number of zeroes of p(x) is", "3", "2", "1", "0", "Each point where the graph meets the x-axis gives one zero."),
    mcq("The greatest number of zeroes that a quadratic polynomial can have is", "2", "1", "3", "0", "A polynomial of degree n has at most n zeroes."),
    mcq("The zeroes of 4x² − 9 are", "3/2 and −3/2", "9/4 and −9/4", "2/3 and −2/3", "3 and −3", "4x² − 9 = (2x − 3)(2x + 3)."),
    mcq("If one zero of kx² + 3x + k is 2, then k is", "−6/5", "6/5", "5/6", "−5/6", "4k + 6 + k = 0 gives k = −6/5."),
    mcq("If α and β are the zeroes of x² − 6x + k and 3α + 2β = 20, then k is", "−16", "16", "8", "−8", "α + β = 6, so α = 20 − 12 = 8 and β = −2. Then k = 8 × (−2) = −16."),
    mcq("If the zeroes of ax² + bx + c (a ≠ 0) are equal in size but opposite in sign, then", "b = 0", "a = 0", "c = 0", "a = c", "The sum of the zeroes is 0, so −b/a = 0 and b = 0."),
  ],
  ar: [
    ar("The polynomial x² + 4 has no real zeroes.", "The square of a real number is never negative.", 0, "x² ≥ 0, so x² + 4 is always at least 4 and never becomes zero."),
    ar("If the product of the zeroes of x² + 3x + 5k is −10, then k = 2.", "The product of the zeroes of ax² + bx + c is c/a.", 3, "The product is 5k = −10, so k = −2 and the assertion is false."),
  ],
  two: [
    q("Find the zeroes of 6x² − 7x − 3.", "6x² − 9x + 2x − 3 = (2x − 3)(3x + 1)\nZeroes: 3/2 and −1/3", "1 Factors | 1 3/2 and −1/3"),
    q("Find a quadratic polynomial whose zeroes are 5 and −3.", "Sum = 2, product = −15\nPolynomial: x² − 2x − 15", "1 Sum and product | 1 x² − 2x − 15"),
    q("If α and β are the zeroes of x² − 5x + 6, find 1/α + 1/β without finding α and β.", "α + β = 5, αβ = 6\n1/α + 1/β = (α + β)/(αβ) = 5/6", "1 (α + β)/(αβ) | 1 5/6"),
    q("If the sum of the zeroes of kx² − 2x + 3k is equal to their product, find k (k ≠ 0).", "Sum = 2/k, product = 3k/k = 3\n2/k = 3, so k = 2/3", "1 Sum and product | 1 k = 2/3"),
    q("One zero of x² − 8x + k is three times the other. Find k.", "Let the zeroes be a and 3a. Then 4a = 8, so a = 2.\nk = a × 3a = 2 × 6 = 12", "1 Zeroes 2 and 6 | 1 k = 12"),
  ],
  three: [
    q("Find the zeroes of 4x² − 4x − 3 and verify the relationship between the zeroes and the coefficients.", "4x² − 6x + 2x − 3 = (2x − 3)(2x + 1), so the zeroes are 3/2 and −1/2.\nSum = 1 and −b/a = 4/4 = 1\nProduct = −3/4 and c/a = −3/4. Verified.", "1 Zeroes 3/2 and −1/2 | 1 Sum verified | 1 Product verified"),
    q("If α and β are the zeroes of x² − 4x + 1, find the value of α² + β².", "α + β = 4, αβ = 1\nα² + β² = (α + β)² − 2αβ = 16 − 2 = 14", "1 Sum and product | 1 (α + β)² − 2αβ | 1 14"),
    q("Find the zeroes of x² + 7x + 10 and form the polynomial whose zeroes are twice these.", "x² + 7x + 10 = (x + 2)(x + 5), so the zeroes are −2 and −5.\nNew zeroes: −4 and −10. Sum = −14, product = 40.\nPolynomial: x² + 14x + 40", "1 −2 and −5 | 1 Sum −14 and product 40 | 1 x² + 14x + 40"),
    q("If α and β are the zeroes of 2x² − 5x + 1, find a quadratic polynomial whose zeroes are 1/α and 1/β.", "α + β = 5/2, αβ = 1/2\nNew sum = (α + β)/(αβ) = 5; new product = 1/(αβ) = 2\nPolynomial: x² − 5x + 2", "1 α + β and αβ | 1 New sum 5 and product 2 | 1 x² − 5x + 2"),
    q("The difference of the zeroes of x² − 9x + k is 5. Find the zeroes and k.", "Let α > β. α + β = 9 and α − β = 5\nα = 7, β = 2\nk = αβ = 14", "1 Two equations | 1 Zeroes 7 and 2 | 1 k = 14"),
  ],
  five: [
    q("(i) Find the zeroes of √3x² + 10x + 7√3.\n(ii) Verify the relationship between these zeroes and the coefficients.", "(i) √3x² + 7x + 3x + 7√3 = x(√3x + 7) + √3(√3x + 7) = (√3x + 7)(x + √3)\nZeroes: −7/√3 and −√3\n(ii) Sum = −7/√3 − √3 = −10/√3 = −b/a\nProduct = (−7/√3)(−√3) = 7 = 7√3/√3 = c/a. Verified.", "1½ Splits the middle term and factorises | ½ First zero | ½ Second zero | 1½ Sum verified | 1 Product verified"),
    q("If α and β are the zeroes of 3x² − 6x + 2, find (i) 1/α + 1/β, (ii) α²β + αβ², (iii) α² + β².", "α + β = 2, αβ = 2/3\n(i) (α + β)/(αβ) = 2 ÷ 2/3 = 3\n(ii) αβ(α + β) = 2/3 × 2 = 4/3\n(iii) (α + β)² − 2αβ = 4 − 4/3 = 8/3", "1 Sum and product | 1 3 | 1 4/3 | 1 (α + β)² − 2αβ | 1 8/3"),
    q("α and β are the zeroes of x² − px + 12, and α − β = 1, where p > 0.\n(i) Find p.\n(ii) Find the zeroes.\n(iii) Form a polynomial whose zeroes are α + 1 and β + 1.", "(i) (α + β)² = (α − β)² + 4αβ\np² = 1 + 48 = 49, so p = 7\n(ii) α + β = 7 and α − β = 1 give α = 4, β = 3\n(iii) New zeroes are 5 and 4: sum 9, product 20.\nPolynomial: x² − 9x + 20", "1 Identity used | 1 p = 7 | 1 4 and 3 | 1 Sum 9 and product 20 | 1 x² − 9x + 20"),
  ],
  cases: [
    caseStudy("The water fountain", "Water from a fountain in a park follows the path h(x) = −x² + 6x, where h is the height in metres and x is the horizontal distance in metres from the nozzle at ground level.",
      ["What is the name of the curve that the water follows?", "A parabola"],
      ["Find the height of the water at a distance of 1 m.", "h(1) = −1 + 6 = 5 m"],
      ["Find the zeroes of h(x). How far from the nozzle does the water land?", "−x(x − 6) = 0, so x = 0 or x = 6.\nThe water lands 6 m from the nozzle.", "1 0 and 6 | 1 Lands 6 m away"],
      ["At what distances from the nozzle is the water 8 m high?", "−x² + 6x = 8, so x² − 6x + 8 = 0\n(x − 2)(x − 4) = 0, so 2 m and 4 m", "1 x² − 6x + 8 = 0 | 1 2 m and 4 m"]),
    caseStudy("The bridge arch", "The arch of a small bridge is modelled by p(x) = x² − 2x − 15 turned upside down, so that the ends of the arch lie at the zeroes of p(x) on the x-axis. One unit stands for 1 metre.",
      ["What is the degree of p(x)?", "2"],
      ["What is the product of the zeroes of p(x)?", "−15"],
      ["Find the zeroes of p(x).", "x² − 5x + 3x − 15 = (x − 5)(x + 3)\nZeroes: 5 and −3", "1 Factors | 1 5 and −3"],
      ["If the zeroes are 5 and −3, find the width of the arch along the x-axis and the x-coordinate of its middle point.", "Width = 5 − (−3) = 8 m\nMiddle point: x = (5 − 3)/2 = 1", "1 8 m | 1 x = 1"]),
  ],
};
