import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 1, Real Numbers. */
export const ch01: BankChapter = {
  match: /real number/i,
  stretch: { mcq: [8, 10], ar: [2], two: [4], three: [4, 5], five: [3] },
  mcq: [
    mcq("The prime factorisation of 156 is", "2² × 3 × 13", "2 × 3² × 13", "2² × 39", "4 × 3 × 13", "156 = 4 × 39 = 2² × 3 × 13, with every factor prime."),
    mcq("The HCF of 96 and 404 is", "4", "2", "8", "12", "96 = 2⁵ × 3 and 404 = 2² × 101, so the HCF is 2² = 4."),
    mcq("If HCF(306, 657) = 9, then LCM(306, 657) is", "22338", "2482", "11169", "201042", "LCM = 306 × 657 ÷ 9 = 22338."),
    mcq("The LCM of 12, 15 and 21 is", "420", "210", "840", "3780", "12 = 2² × 3, 15 = 3 × 5, 21 = 3 × 7, so the LCM is 2² × 3 × 5 × 7 = 420."),
    mcq("Which of these numbers is irrational?", "√7", "√49", "0.25", "22/7", "7 is not a perfect square, so √7 is irrational."),
    mcq("If a = 2³ × 3² and b = 2² × 3³ × 5, then HCF(a, b) is", "2² × 3²", "2³ × 3³ × 5", "2 × 3", "2² × 3³", "The HCF takes the smallest power of each common prime."),
    mcq("The product of a non-zero rational number and an irrational number is", "always irrational", "always rational", "always an integer", "always zero", "If the product were rational, dividing by the rational number would make the irrational number rational."),
    mcq("The largest number that divides 70 and 125 leaving remainders 5 and 8 respectively is", "13", "65", "9", "17", "It divides 70 − 5 = 65 and 125 − 8 = 117, and HCF(65, 117) = 13."),
    mcq("The LCM of two numbers is 182 and their HCF is 13. If one number is 26, the other is", "91", "14", "7", "364", "Other number = 182 × 13 ÷ 26 = 91."),
    mcq("For which natural numbers n does 6ⁿ end with the digit 0?", "For no value of n", "For every n", "Only for even n", "Only for n divisible by 5", "6ⁿ has only the primes 2 and 3, and a number ending in 0 must also have 5 as a factor."),
  ],
  ar: [
    ar("The HCF of two consecutive natural numbers is 1.", "Two consecutive natural numbers have no common prime factor.", 0, "A common factor would also divide their difference, 1. With no common prime factor the HCF is 1."),
    ar("The sum of two irrational numbers is always irrational.", "√2 and −√2 are both irrational numbers.", 3, "√2 + (−√2) = 0, which is rational, so the assertion is false."),
  ],
  two: [
    q("Find the HCF and LCM of 26 and 91 and verify that HCF × LCM = product of the two numbers.", "26 = 2 × 13 and 91 = 7 × 13\nHCF = 13, LCM = 2 × 7 × 13 = 182\n13 × 182 = 2366 and 26 × 91 = 2366. Verified.", "1 HCF 13 and LCM 182 | 1 Both products are 2366"),
    q("Explain why 7 × 11 × 13 + 13 is a composite number.", "7 × 11 × 13 + 13 = 13(77 + 1) = 13 × 78\nIt has factors other than 1 and itself, so it is composite.", "1 Takes 13 common | 1 Has more than two factors, so composite"),
    q("Can two numbers have 18 as their HCF and 380 as their LCM? Give a reason.", "The HCF of two numbers must divide their LCM.\n380 ÷ 18 is not a whole number, so it is not possible.", "1 HCF must divide the LCM | 1 18 does not divide 380, so no"),
    q("Given that √5 is irrational, show that 3 + 2√5 is irrational.", "Suppose 3 + 2√5 = r, a rational number.\nThen √5 = (r − 3)/2, which is rational. This contradicts the fact that √5 is irrational.\nSo 3 + 2√5 is irrational.", "1 √5 = (r − 3)/2 | 1 Contradiction and conclusion"),
    q("Two ropes are 48 m and 60 m long. They are to be cut into pieces of equal length with nothing left over. Find the greatest possible length of each piece.", "48 = 2⁴ × 3 and 60 = 2² × 3 × 5\nHCF = 2² × 3 = 12, so each piece can be 12 m long.", "1 Prime factors, HCF needed | 1 12 m"),
  ],
  three: [
    q("Prove that √5 is an irrational number.", "Suppose √5 = p/q, where p and q are integers with no common factor other than 1 and q ≠ 0.\nThen p² = 5q², so 5 divides p² and hence 5 divides p. Let p = 5k.\nThen 25k² = 5q², so q² = 5k², and 5 divides q² and hence q.\nSo p and q have the common factor 5, which contradicts our assumption. Hence √5 is irrational.", "½ Assumes √5 = p/q in lowest terms | 1 5 divides p | 1 5 divides q | ½ Contradiction and conclusion"),
    q("Three bells ring at intervals of 9, 12 and 15 minutes. They ring together at 8:00 am. When will they next ring together?", "9 = 3², 12 = 2² × 3, 15 = 3 × 5\nLCM = 2² × 3² × 5 = 180 minutes = 3 hours\nThey will next ring together at 11:00 am.", "1 Prime factors | 1 LCM = 180 | 1 11:00 am"),
    q("Find the HCF and LCM of 72, 108 and 180 by prime factorisation.", "72 = 2³ × 3², 108 = 2² × 3³, 180 = 2² × 3² × 5\nHCF = 2² × 3² = 36\nLCM = 2³ × 3³ × 5 = 1080", "1 Prime factorisations | 1 HCF = 36 | 1 LCM = 1080"),
    q("Given that √2 is irrational, prove that 5 − 3√2 is irrational.", "Suppose 5 − 3√2 = a/b, where a and b are integers and b ≠ 0.\nThen 3√2 = 5 − a/b, so √2 = (5b − a)/(3b).\nThe right side is rational, so √2 would be rational, which is false.\nHence 5 − 3√2 is irrational.", "½ Assumes it is rational | 1½ √2 = (5b − a)/(3b) | 1 Contradiction and conclusion"),
    q("Find the smallest number which, when divided by 28 and 32, leaves remainders 8 and 12 respectively.", "28 − 8 = 20 and 32 − 12 = 20, so the number is 20 less than a common multiple of 28 and 32.\nLCM(28, 32) = 2⁵ × 7 = 224\nNumber = 224 − 20 = 204", "1 Common difference 20 | 1 LCM = 224 | 1 204"),
  ],
  five: [
    q("(i) State the Fundamental Theorem of Arithmetic.\n(ii) Use it to find the HCF and LCM of 336 and 54.\n(iii) Verify that HCF × LCM = product of the numbers.", "(i) Every composite number can be written as a product of primes, and this factorisation is unique apart from the order of the factors.\n(ii) 336 = 2⁴ × 3 × 7 and 54 = 2 × 3³\nHCF = 2 × 3 = 6; LCM = 2⁴ × 3³ × 7 = 3024\n(iii) 6 × 3024 = 18144 and 336 × 54 = 18144. Verified.", "1 Statement | 1 Prime factorisations | 1 HCF = 6 | 1 LCM = 3024 | 1 Verified, 18144"),
    q("Prove that √3 is irrational. Hence show that 2 + √3 is also irrational.", "Suppose √3 = p/q with p and q integers having no common factor and q ≠ 0.\np² = 3q², so 3 divides p. Let p = 3k.\n9k² = 3q² gives q² = 3k², so 3 divides q. This contradicts that p and q have no common factor. So √3 is irrational.\nIf 2 + √3 = r were rational, then √3 = r − 2 would be rational, a contradiction. So 2 + √3 is irrational.", "½ Assumption in lowest terms | 1 3 divides p | 1 3 divides q | ½ Contradiction | 1 √3 = r − 2 | 1 Conclusion for 2 + √3"),
    q("A hall 18 m 72 cm long and 13 m 20 cm wide is to be paved with identical square tiles, without cutting any tile.\n(i) Find the side of the largest tile that can be used.\n(ii) Find the number of such tiles needed.\n(iii) Find their cost at ₹ 45 each.", "(i) 1872 cm = 2⁴ × 3² × 13 and 1320 cm = 2³ × 3 × 5 × 11\nHCF = 2³ × 3 = 24, so the side is 24 cm.\n(ii) Number = (1872 ÷ 24) × (1320 ÷ 24) = 78 × 55 = 4290\n(iii) Cost = 4290 × 45 = ₹ 1,93,050", "1 Prime factorisations | 1 Side 24 cm | 1 78 and 55 | 1 4290 tiles | 1 ₹ 1,93,050"),
  ],
  cases: [
    caseStudy("Books for the library", "A school has 336 Science books, 240 Hindi books and 96 Maths books. The librarian wants to put them in stacks so that every stack has the same number of books and only one subject, and the number of books in each stack is as large as possible.",
      ["Write 96 as a product of primes.", "96 = 2⁵ × 3"],
      ["Does the librarian need the HCF or the LCM of the three numbers?", "The HCF."],
      ["Find the number of books in each stack.", "336 = 2⁴ × 3 × 7, 240 = 2⁴ × 3 × 5, 96 = 2⁵ × 3\nHCF = 2⁴ × 3 = 48 books in each stack", "1 Prime factorisations | 1 48"],
      ["If each stack has 48 books, find the total number of stacks.", "336/48 + 240/48 + 96/48 = 7 + 5 + 2 = 14 stacks", "1 7, 5 and 2 | 1 14 stacks"]),
    caseStudy("Laps of the ground", "Asha, Bina and Chetna start walking together from the same point around a circular track in the same direction. They take 12 minutes, 15 minutes and 18 minutes to complete one round.",
      ["What is the HCF of 12, 15 and 18?", "3"],
      ["After how many minutes will Asha and Bina first be together at the starting point?", "LCM(12, 15) = 60 minutes"],
      ["After how many minutes will all three first be together at the starting point?", "12 = 2² × 3, 15 = 3 × 5, 18 = 2 × 3²\nLCM = 2² × 3² × 5 = 180 minutes", "1 Prime factorisations | 1 180 minutes"],
      ["All three meet at the starting point after 180 minutes. How many rounds has each completed by then?", "Asha: 180/12 = 15; Bina: 180/15 = 12; Chetna: 180/18 = 10", "1 Divides 180 by each time | 1 15, 12 and 10"]),
  ],
};
