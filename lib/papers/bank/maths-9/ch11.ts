import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 11, The World of Algorithms. */
export const ch11: BankChapter = {
  match: /algorithm/i,
  mcq: [
    mcq("gcd(48, 18) is", "6", "3", "9", "144", "48 mod 18 = 12, 18 mod 12 = 6, 12 mod 6 = 0, so the gcd is 6."),
    mcq("The value of 87 mod 12 is", "3", "7", "5", "9", "87 = 7 × 12 + 3, so the remainder is 3."),
    mcq("Using Euclid's subtraction step, gcd(91, 35) is the same as", "gcd(35, 56)", "gcd(91, 56)", "gcd(35, 126)", "gcd(56, 126)", "gcd(m, n) = gcd(n, m − n), and 91 − 35 = 56."),
    mcq("When Euclid's algorithm reaches gcd(m, 0), the answer to report is", "m", "0", "1", "m − 1", "Every number divides 0, so the greatest common divisor of m and 0 is m."),
    mcq("The number of divisors of 18 is", "6", "4", "5", "3", "They are 1, 2, 3, 6, 9 and 18."),
    mcq("To find all common divisors of m and n by checking numbers one by one, it is enough to check from 1 up to", "the smaller of m and n", "the larger of m and n", "m + n", "m × n", "A common divisor cannot be greater than the smaller number."),
    mcq("An algorithm is", "a step-by-step procedure to solve a problem", "a guess that is checked later", "a list of answers", "a formula with only one step", "An algorithm gives precise steps that lead to the answer."),
    mcq("In the digit-by-digit method of adding two numbers, the greatest value a carry can have is", "1", "2", "9", "10", "The greatest column sum is 9 + 9 + 1 = 19, so the carry is at most 1."),
    mcq("Two numbers have gcd 1. One of them is 15. The other can be", "28", "25", "21", "9", "28 = 2² × 7 has no common factor with 15 = 3 × 5."),
    mcq("If the gcd of 12 and n is 12, then n must be", "a multiple of 12", "a factor of 12", "a prime number", "less than 12", "12 divides n, so n is a multiple of 12."),
  ],
  ar: [
    ar("gcd(99, 2) needs fewer steps by the division method than by repeated subtraction.", "m mod n gives in one step the number left after subtracting n from m as many times as possible.", 0, "One division step, 99 mod 2 = 1, does the work of 49 subtractions."),
    ar("gcd(20, 30) = gcd(30, 50).", "gcd(20, 30) = 5.", 2, "Both sides are 10, so A is true. R is false because gcd(20, 30) = 10."),
  ],
  two: [
    q("Find gcd(375, 825) by the division method (Euclid's algorithm with remainders).", "825 mod 375 = 75\n375 mod 75 = 0\nSo gcd(375, 825) = gcd(75, 0) = 75.", "1 825 mod 375 = 75 | 1 375 mod 75 = 0, so the gcd is 75"),
    q("Carry out the algorithm for finding the divisors of 20. Write the list each time it changes.", "[1], [1, 2], [1, 2, 4], [1, 2, 4, 5], [1, 2, 4, 5, 10], [1, 2, 4, 5, 10, 20]", "1 Checks numbers in order from 1 | 1 Correct final list 1, 2, 4, 5, 10, 20"),
    q("If d divides both m and n (m > n), show that d also divides m − n.", "Let m = ad and n = bd for natural numbers a and b.\nm − n = ad − bd = (a − b)d.\nSo d divides m − n.", "1 m = ad and n = bd | 1 m − n = (a − b)d"),
    q("The gcd of two numbers is 12 and their product is 4320. Find their lcm.", "gcd × lcm = product of the numbers.\nlcm = 4320/12 = 360.", "1 Uses gcd × lcm = product | 1 360"),
    q("Use Euclid's subtraction algorithm to find gcd(28, 12). Show each step.", "gcd(28, 12) = gcd(12, 16) = gcd(16, 12) = gcd(12, 4) = gcd(4, 8) = gcd(8, 4) = gcd(4, 4) = gcd(4, 0) = 4", "1 Correct subtraction steps | 1 Answer 4"),
  ],
  three: [
    q("Write an algorithm to check whether a natural number n (n > 1) is prime. Use it to check 21.", "1. For each number j in 2, 3, …, n − 1, check whether j divides n.\n2. If some j divides n, stop and report “not prime”.\n3. If no j divides n, report “prime”.\nFor n = 21: 2 does not divide 21, 3 divides 21, so report “not prime”.", "1 Checks possible divisors in order | 1 Correct report in both cases | 1 21 is not prime because 3 divides it"),
    q("Find gcd(1071, 462) by the division method, and then their lcm.", "1071 mod 462 = 147\n462 mod 147 = 21\n147 mod 21 = 0\nSo gcd = 21.\nlcm = (1071 × 462)/21 = 1071 × 22 = 23562.", "1 Remainders 147 and 21 | 1 gcd = 21 | 1 lcm = 23562"),
    q("Write an algorithm to find the lcm of two natural numbers m and n (m ≥ n) by checking multiples of m. Use it for 12 and 8.", "1. Start with k = m.\n2. If n divides k, report k and stop.\n3. Otherwise add m to k and go back to step 2.\nFor 12 and 8: k = 12, 8 does not divide 12; k = 24, 8 divides 24. The lcm is 24.", "1 Checks multiples of m in order | 1 Stops at the first one that n divides | 1 24 with the steps shown"),
    q("Two ropes are 96 m and 72 m long. They are to be cut into equal pieces of the greatest possible length with no rope left. Use Euclid's division method to find the length of each piece and the number of pieces.", "96 mod 72 = 24, 72 mod 24 = 0, so the gcd is 24.\nEach piece is 24 m long.\nPieces = 96/24 + 72/24 = 4 + 3 = 7.", "1 gcd found by remainders | 1 24 m | 1 7 pieces"),
    q("In the algorithm for adding two numbers digit by digit:\n(i) Why are the numbers written with their rightmost digits aligned?\n(ii) Why can the carry never be more than 1?\n(iii) What goes wrong if the last step (writing the final carry) is left out? Give an example.", "(i) So that digits of the same place value (ones with ones, tens with tens) are added.\n(ii) The greatest sum in a column is 9 + 9 + 1 = 19, so at most 1 ten is carried.\n(iii) The leading 1 is lost: 58 + 67 would give 25 instead of 125.", "1 Same place values are added | 1 Greatest column sum is 19 | 1 Correct effect with an example"),
  ],
  five: [
    q("(i) Prove that any common divisor of m and n (m > n) is a common divisor of n and m − n, and that any common divisor of n and m − n is a common divisor of m and n.\n(ii) What does this tell us about gcd(m, n)?\n(iii) Use it to find gcd(65, 26).", "(i) If d divides m and n, then m = ad and n = bd, so m − n = (a − b)d and d divides m − n.\nIf d divides n and m − n, then n = xd and m − n = yd, so m = n + (m − n) = (x + y)d and d divides m.\n(ii) The two pairs have exactly the same common divisors, so gcd(m, n) = gcd(n, m − n).\n(iii) gcd(65, 26) = gcd(39, 26) = gcd(26, 13) = gcd(13, 13) = 13", "1 First part | 1 Second part | 1 gcd(m, n) = gcd(n, m − n) | 2 13 with correct steps"),
    q("(i) Find gcd(2024, 748) by the division method, showing every remainder.\n(ii) How many division steps did you use?\n(iii) If we checked every number from 1 to the smaller number instead, how many numbers would be checked?\n(iv) What does this tell you about the two algorithms?", "(i) 2024 mod 748 = 528\n748 mod 528 = 220\n528 mod 220 = 88\n220 mod 88 = 44\n88 mod 44 = 0\ngcd = 44\n(ii) 5 steps\n(iii) 748 numbers\n(iv) Both give the correct answer, but the division method is far more efficient.", "2 Correct remainders 528, 220, 88, 44, 0 | 1 gcd = 44 | ½ 5 steps | ½ 748 numbers | 1 Division method is more efficient"),
    q("The divisors of a number occur in pairs; for example, 18 = 1 × 18 = 2 × 9 = 3 × 6.\n(i) Write the divisor pairs of 36.\n(ii) Why is it enough to check numbers up to √n to find all divisors of n?\n(iii) Write an algorithm that uses this idea to list all divisors of n.\n(iv) How many numbers does it check for n = 400?", "(i) (1, 36), (2, 18), (3, 12), (4, 9), (6, 6)\n(ii) If n = a × b, both a and b cannot be greater than √n, so one number of each pair is at most √n.\n(iii) Start with an empty list. For each j = 1, 2, 3, … while j × j ≤ n: if j divides n, add j and n/j to the list (add j only once if j = n/j). Report the list.\n(iv) √400 = 20, so it checks 20 numbers.", "1 All five pairs | 1 Correct reason | 2 Correct algorithm | 1 20 numbers"),
  ],
  cases: [
    caseStudy("Packing Onam gifts", "A club has 84 pens and 126 notebooks. It wants to make the greatest number of identical gift packs, using all the pens and all the notebooks.",
      ["What should be found for this: the gcd or the lcm of 84 and 126?", "The gcd"],
      ["Find 126 mod 84.", "126 = 1 × 84 + 42, so 126 mod 84 = 42."],
      ["Find the greatest number of packs, and what is in each pack.", "84 mod 42 = 0, so the gcd is 42.\n42 packs, each with 2 pens and 3 notebooks.", "1 42 packs | 1 2 pens and 3 notebooks in each"],
      ["The club also gets 63 stickers and wants to use all of them too. What is the greatest number of identical packs now?", "gcd(84, 126) = 42, because 126 mod 84 = 42 and 84 mod 42 = 0.\ngcd(42, 63): 63 mod 42 = 21, 42 mod 21 = 0, so it is 21.\n21 packs.", "1 gcd(42, 63) by a correct method | 1 21 packs"]),
    caseStudy("The robot's instructions", "A robot follows this algorithm on two natural numbers m and n.\nStep 1: If n = 0, say m and stop.\nStep 2: Find r = m mod n.\nStep 3: Replace m by n and n by r. Go to Step 1.",
      ["What does the robot say if m = 7 and n = 0?", "7"],
      ["What is r the first time if m = 50 and n = 15?", "50 mod 15 = 5"],
      ["What does the robot say for m = 90 and n = 24? Show the values of m and n each time.", "(90, 24) → (24, 18) → (18, 6) → (6, 0). The robot says 6.", "1 Correct pairs | 1 6"],
      ["What happens if the robot starts with the smaller number first, m = 24 and n = 90? Does the algorithm still work?", "24 mod 90 = 24, so (24, 90) → (90, 24). The numbers are exchanged in one step and it goes on as usual. It still works and gives 6.", "1 First step exchanges the numbers | 1 Still works and gives 6"]),
  ],
};
