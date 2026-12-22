import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 3, The World of Numbers. */
export const ch03: BankChapter = {
  match: /world of numbers|number system|real number/i,
  mcq: [
    mcq("Which of these is an irrational number?", "√12", "√81", "0.3333…", "22/7", "√12 = 2√3 is irrational. √81 = 9, 0.3333… = 1/3 and 22/7 are all rational."),
    mcq("The decimal form of 13/250 is", "terminating", "non-terminating repeating", "non-terminating non-repeating", "not possible to write", "250 = 2 × 5³ has only the prime factors 2 and 5, so the decimal terminates (0.052)."),
    mcq("The value of |−7 + 3| is", "4", "−4", "10", "−10", "−7 + 3 = −4 and its absolute value is 4."),
    mcq("The distance between −4 and 3 on the number line is", "7", "1", "−7", "−1", "Distance = |−4 − 3| = 7."),
    mcq("0.4444… written as a fraction is", "4/9", "4/10", "44/100", "2/5", "Let x = 0.444…; 10x − x = 4, so x = 4/9."),
    mcq("A rational number between 1/4 and 1/2 is", "3/8", "1/8", "5/8", "3/4", "1/4 = 2/8 and 1/2 = 4/8, so 3/8 lies between them."),
    mcq("The value of (−8) × (−7) − 0 × 5 is", "56", "−56", "51", "0", "The product of two negative numbers is positive: 56 − 0 = 56."),
    mcq("How many rational numbers lie between 3.1415 and 3.1416?", "Infinitely many", "None", "Exactly one", "Exactly nine", "Between any two rational numbers there are infinitely many rational numbers."),
    mcq("If the legs of a right-angled triangle are 1 unit and 2 units, its hypotenuse is", "√5 units", "√3 units", "3 units", "5 units", "Hypotenuse = √(1² + 2²) = √5."),
    mcq("Which of these fractions has a repeating decimal?", "4/15", "7/20", "9/8", "3/125", "15 = 3 × 5 has the prime factor 3, so 4/15 repeats. The others have only 2s and 5s in the denominator."),
  ],
  ar: [
    ar("√2 is an irrational number.", "√2 cannot be written in the form p/q, where p and q are integers and q ≠ 0.", 0, "Not being expressible as p/q is the meaning of irrational, so R explains A."),
    ar("The sum of two irrational numbers is always irrational.", "√3 + (−√3) = 0, which is rational.", 3, "The example in R shows that A is false."),
  ],
  two: [
    q("Find three rational numbers between −1/2 and 1/4.", "−1/2 = −4/8 and 1/4 = 2/8.\nThree rational numbers between them are −3/8, −1/8 and 1/8 (other answers are possible).", "1 Same denominator, or another correct method | 1 Any three correct rational numbers"),
    q("Express 0.272727… in the form p/q in lowest terms.", "Let x = 0.2727…\n100x = 27.2727…\n99x = 27\nx = 27/99 = 3/11", "½ Lets x = 0.2727… and multiplies by 100 | 1 99x = 27 | ½ x = 3/11"),
    q("A tailor has 15 metres of silk. One kurta needs 2¼ metres. How many full kurtas can be made, and how much silk is left?", "2¼ = 9/4.\n15 ÷ 9/4 = 60/9 = 6⅔, so 6 full kurtas.\nSilk used = 6 × 9/4 = 13½ m. Silk left = 1½ m.", "1 15 ÷ 9/4 = 6⅔, so 6 kurtas | 1 1½ m left"),
    q("Without long division, say whether 7/20 and 5/12 have terminating or repeating decimals. Give reasons.", "20 = 2² × 5 has only the prime factors 2 and 5, so 7/20 terminates.\n12 = 2² × 3 has the prime factor 3 and 5/12 is in lowest terms, so 5/12 repeats.", "1 7/20 terminates, with reason | 1 5/12 repeats, with reason"),
    q("Simplify using the distributive property: (−3/7) × 5/11 + (−3/7) × 6/11.", "= (−3/7) × (5/11 + 6/11)\n= (−3/7) × 11/11\n= −3/7", "1 Takes −3/7 out as a common factor | 1 Answer −3/7"),
  ],
  three: [
    q("Prove that √3 is an irrational number.", "Suppose √3 is rational. Then √3 = p/q, where p and q are integers with no common factor other than 1 and q ≠ 0.\nSquaring: p² = 3q², so 3 divides p² and hence 3 divides p.\nLet p = 3k. Then 9k² = 3q², so q² = 3k², and 3 divides q² and hence q.\nSo 3 is a common factor of p and q, which contradicts our assumption.\nHence √3 is irrational.", "½ Assumes √3 = p/q in lowest terms | 1 Shows 3 divides p | 1 Shows 3 divides q | ½ Contradiction and conclusion"),
    q("Express 0.1666… in the form p/q and check your answer by dividing.", "Let x = 0.1666…\n10x = 1.666… and 100x = 16.666…\n100x − 10x = 15, so 90x = 15 and x = 15/90 = 1/6.\nCheck: 1 ÷ 6 = 0.1666…", "1 Writes 10x = 1.666… and 100x = 16.666… | 1 90x = 15 | 1 x = 1/6 with the check"),
    q("Show how to construct a segment of length √5 units on the number line.", "Mark O at 0 and A at 2, so OA = 2 units.\nAt A draw AB perpendicular to the number line with AB = 1 unit. Join OB.\nOB² = 2² + 1² = 5, so OB = √5 units.\nWith centre O and radius OB, draw an arc to cut the number line on the right of O at P. Then P represents √5.", "1 OA = 2 and a perpendicular AB = 1 | 1 OB = √5 by the Baudhāyana–Pythagoras theorem | 1 Arc with centre O and radius OB gives the point √5"),
    q("Simplify: (−1/4) + (5/12) ÷ (1/3) − |−2/3|.", "(5/12) ÷ (1/3) = (5/12) × 3 = 5/4\n|−2/3| = 2/3\n−1/4 + 5/4 − 2/3 = 1 − 2/3 = 1/3", "1 Division done first: 5/4 | ½ |−2/3| = 2/3 | 1½ Correct simplification to 1/3"),
    q("Using algebra, show that 0.9999… is equal to 1.", "Let x = 0.9999…\n10x = 9.9999…\n10x − x = 9\n9x = 9, so x = 1.\nHence 0.9999… = 1.", "1 Lets x = 0.999… and writes 10x = 9.999… | 1 Subtracts to get 9x = 9 | 1 x = 1 and conclusion"),
  ],
  five: [
    q("(i) Prove that √2 is irrational.\n(ii) Hence show that 5 + √2 is irrational.", "(i) Suppose √2 = p/q in lowest terms, with q ≠ 0. Then p² = 2q², so p² is even and p is even.\nLet p = 2k. Then 4k² = 2q², so q² = 2k² and q is even.\nThen 2 divides both p and q, which contradicts lowest terms. So √2 is irrational.\n(ii) Suppose 5 + √2 = r is rational. Then √2 = r − 5, which is the difference of two rational numbers and so is rational. This contradicts (i). Hence 5 + √2 is irrational.", "½ Assumes √2 = p/q in lowest terms | 1 p is even | 1 q is even | ½ Contradiction, so √2 is irrational | 1 Writes √2 = r − 5, a rational number | 1 Contradiction and conclusion for 5 + √2"),
    q("(i) Express 0.545454… and 0.4545… as fractions in lowest terms.\n(ii) Find their sum and their product.\n(iii) Write the decimal form of the sum. Is it terminating?", "(i) x = 0.5454…: 100x − x = 54, x = 54/99 = 6/11.\ny = 0.4545…: 100y − y = 45, y = 45/99 = 5/11.\n(ii) Sum = 6/11 + 5/11 = 1. Product = 30/121.\n(iii) The sum is 1, which is an integer, so its decimal form (1.0) is terminating.", "1 6/11 with working | 1 5/11 with working | 1 Sum = 1 | 1 Product = 30/121 | 1 Sum is 1.0, terminating"),
    q("Classify each number as rational or irrational and give a reason. Write the rational ones as p/q in lowest terms.\n(i) √(16/25) (ii) 0.1234512345… (iii) 1.01001000100001… (iv) √18 (v) 2.375", "(i) √(16/25) = 4/5, rational.\n(ii) The block 12345 repeats, so rational: 12345/99999 = 4115/33333.\n(iii) It neither ends nor repeats a single block, so irrational.\n(iv) √18 = 3√2, irrational because √2 is irrational.\n(v) 2.375 = 2375/1000 = 19/8, rational (terminating).", "1 (i) Rational, 4/5 | 1 (ii) Rational because a block repeats, 12345/99999 or simpler | 1 (iii) Irrational, with reason | 1 (iv) Irrational, 3√2 | 1 (v) Rational, 19/8"),
  ],
  cases: [
    caseStudy("A trader's accounts", "In Brahmagupta's rules, a fortune is a positive number and a debt is a negative number. A spice trader starts with a debt of ₹850. The next day the trader makes a profit of ₹1,200. The following week there is a loss of ₹450.",
      ["Write the starting position as an integer.", "−850"],
      ["What is the trader's position after the profit of ₹1,200?", "−850 + 1200 = +350, a fortune of ₹350."],
      ["Write the whole story as one expression with integers and find the final position.", "(−850) + 1200 + (−450) = 350 − 450 = −100.\nThe trader has a debt of ₹100.", "1 Correct expression | 1 −100, a debt of ₹100"],
      ["A friend cancels a debt of ₹300 from the final position. Write this as a subtraction and find the new position.", "Final position = −850 + 1200 − 450 = −100.\nCancelling a debt: −100 − (−300) = −100 + 300 = +200, a fortune of ₹200.", "1 −100 − (−300) | 1 +200, a fortune of ₹200"]),
    caseStudy("Magic of 1/7", "Ravi divides 1 by 7 and gets 0.142857142857… He then finds 2/7 = 0.285714285714… and notices that the same six digits come back in a different starting place. He calls 142857 a cyclic number.",
      ["How many digits are in the repeating block of 1/7?", "6 digits"],
      ["Is 1/7 rational or irrational? Give a reason.", "Rational, because it is of the form p/q (its decimal is non-terminating but repeating)."],
      ["Write the decimal form of 3/7 up to six decimal places and check that its digits are the digits of 142857.", "3 × 0.142857… = 0.428571…\nThe digits 4, 2, 8, 5, 7, 1 are 142857 starting from 4.", "1 0.428571 | 1 Same digits in cyclic order"],
      ["Find the value of 142857 × 7, and use it to explain which number 0.142857142857… × 7 should be equal to.", "142857 × 7 = 999999.\nSo 0.142857142857… × 7 = 0.999999… = 1, as expected because 1/7 × 7 = 1.", "1 999999 | 1 0.999… = 1 (or 1/7 × 7 = 1)"]),
  ],
};
