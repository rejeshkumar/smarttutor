import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 8, Predicting What Comes Next: Exploring Sequences and Progressions. */
export const ch08: BankChapter = {
  match: /sequence|progression/i,
  mcq: [
    mcq("The 10th term of the AP 3, 8, 13, 18, … is", "48", "53", "45", "50", "t₁₀ = 3 + 9 × 5 = 48."),
    mcq("The common difference of the AP 21, 18, 15, … is", "−3", "3", "18", "−6", "18 − 21 = −3."),
    mcq("If tₙ = 5n − 3, then t₁₅ is", "72", "75", "78", "12", "5 × 15 − 3 = 72."),
    mcq("The common ratio of the GP 5, −10, 20, −40, … is", "−2", "2", "−15", "−1/2", "−10 ÷ 5 = −2."),
    mcq("Which of these is a GP?", "2, 6, 18, 54", "2, 6, 10, 14", "1, 4, 9, 16", "1, 3, 6, 10", "Each term is 3 times the one before it."),
    mcq("The sum 1 + 2 + 3 + … + 40 is", "820", "800", "1640", "780", "n(n + 1)/2 = 40 × 41/2 = 820."),
    mcq("A sequence has t₁ = −5 and tₙ₊₁ = tₙ + 3. Its 4th term is", "4", "7", "1", "−14", "−5, −2, 1, 4."),
    mcq("The nth term of the AP 11, 8, 5, 2, … is", "14 − 3n", "11 − 3n", "3n + 8", "8 + 3n", "tₙ = 11 + (n − 1)(−3) = 14 − 3n."),
    mcq("If k, 10, 16 are three terms of an AP in order, the value of k is", "4", "6", "8", "3", "10 − k = 16 − 10 = 6, so k = 4."),
    mcq("The 6th term of the GP 2, 6, 18, … is", "486", "162", "1458", "32", "2 × 3⁵ = 2 × 243 = 486."),
  ],
  ar: [
    ar("The sequence 4, 4, 4, 4, … is an AP.", "A sequence is an AP when the difference between each term and the one before it is constant.", 0, "Every difference is 0, which is constant, so it is an AP with d = 0."),
    ar("0 is a term of the AP 20, 17, 14, …", "The common difference of the AP 20, 17, 14, … is −3.", 3, "20 − 3(n − 1) = 0 gives n − 1 = 20/3, not a whole number, so 0 is not a term. R is true."),
  ],
  two: [
    q("Which term of the AP 21, 18, 15, … is −81?", "a = 21, d = −3.\n21 + (n − 1)(−3) = −81\n(n − 1) = 34, so n = 35.\nIt is the 35th term.", "1 Correct equation | 1 n = 35"),
    q("Is 172 a term of the sequence tₙ = 5n − 3? Justify.", "5n − 3 = 172 gives 5n = 175 and n = 35, a natural number.\nSo 172 is the 35th term.", "1 n = 35 | 1 Yes, because n is a natural number"),
    q("How many two-digit numbers are divisible by 3?", "They are 12, 15, …, 99, an AP with a = 12, d = 3.\n12 + (n − 1)3 = 99, so n − 1 = 29 and n = 30.\nThere are 30 such numbers.", "1 AP 12, 15, …, 99 | 1 30"),
    q("Write the explicit rule and the recursive rule for the GP 4, 12, 36, …", "a = 4, r = 3.\nExplicit: tₙ = 4 × 3ⁿ⁻¹\nRecursive: t₁ = 4, tₙ₊₁ = 3tₙ", "1 tₙ = 4 × 3ⁿ⁻¹ | 1 t₁ = 4 and tₙ₊₁ = 3tₙ"),
    q("Find the first four terms of the sequence tₙ = n² − 2n + 3. Is it an AP? Give a reason.", "t₁ = 2, t₂ = 3, t₃ = 6, t₄ = 11.\nThe differences are 1, 3, 5, which are not equal, so it is not an AP.", "1 2, 3, 6, 11 | 1 Not an AP, with reason"),
  ],
  three: [
    q("The 11th term of an AP is 38 and its 16th term is 73. Find its 31st term.", "a + 10d = 38 and a + 15d = 73.\nSubtracting: 5d = 35, so d = 7 and a = −32.\nt₃₁ = −32 + 30 × 7 = 178.", "1 Correct equations | 1 d = 7 and a = −32 | 1 t₃₁ = 178"),
    q("The 8th term of a GP with common ratio 2 is 192. Find its first term and its 12th term.", "a × 2⁷ = 192, so a = 192/128 = 3/2.\nt₁₂ = (3/2) × 2¹¹ = 3 × 1024 = 3072.\n(Or t₁₂ = 192 × 2⁴ = 3072.)", "1 a × 2⁷ = 192 | 1 a = 3/2 | 1 t₁₂ = 3072"),
    q("Harish started work at an annual salary of ₹5,00,000 and gets an increase of ₹20,000 each year.\n(i) Write his salary in the nth year.\n(ii) What is his salary in the 6th year?\n(iii) In which year does it reach ₹7,00,000?", "(i) tₙ = 500000 + (n − 1) × 20000\n(ii) t₆ = 500000 + 100000 = ₹6,00,000\n(iii) 500000 + (n − 1)20000 = 700000, n − 1 = 10, n = 11: in the 11th year", "1 Correct expression | 1 ₹6,00,000 | 1 11th year (after 10 years)"),
    q("The third term of an AP is 16 and its 7th term is 12 more than its 5th term. Find the AP.", "t₇ − t₅ = 2d = 12, so d = 6.\na + 2d = 16, so a = 4.\nThe AP is 4, 10, 16, 22, …", "1 d = 6 | 1 a = 4 | 1 AP 4, 10, 16, 22, …"),
    q("How many three-digit numbers are divisible by 7?", "The smallest is 105 and the largest is 994.\n105, 112, …, 994 is an AP with d = 7.\n105 + (n − 1)7 = 994\nn − 1 = 889/7 = 127, so n = 128.", "1 First 105 and last 994 | 1 Correct equation | 1 128"),
  ],
  five: [
    q("A ball is dropped from a height of 80 m. Each time it hits the ground it bounces to half the height from which it fell.\n(i) Write the heights of the first four bounces.\n(ii) What kind of sequence is this? Write the height of the nth bounce.\n(iii) After which bounce is the height first less than 1 m?\n(iv) Find the total distance the ball has travelled when it hits the ground for the 4th time.", "(i) 40 m, 20 m, 10 m, 5 m\n(ii) A GP with a = 40 and r = 1/2. Height of the nth bounce = 40 × (1/2)ⁿ⁻¹ m.\n(iii) 40, 20, 10, 5, 2.5, 1.25, 0.625: the 7th bounce.\n(iv) It falls 80 m, then goes up and down 40, 20 and 10 before the 4th hit.\nTotal = 80 + 2(40 + 20 + 10) = 80 + 140 = 220 m", "1 40, 20, 10, 5 m | 1½ GP with nth term 40 × (1/2)ⁿ⁻¹ | 1 7th bounce | 1½ 220 m"),
    q("(i) Show that the sum of the first n natural numbers is n(n + 1)/2.\n(ii) A child arranges marbles with 1 in the first row, 2 in the second row, and so on up to 25 rows. How many marbles are used?\n(iii) The child has 406 marbles. How many full rows of this kind can be made?", "(i) S = 1 + 2 + … + n and also S = n + (n − 1) + … + 1.\nAdding term by term, 2S = (n + 1) + (n + 1) + … n times = n(n + 1), so S = n(n + 1)/2.\n(ii) 25 × 26/2 = 325 marbles\n(iii) n(n + 1)/2 = 406, so n(n + 1) = 812 = 28 × 29 and n = 28 rows", "2 Writes the sum forwards and backwards and adds to get n(n + 1)/2 | 1 325 | 1 n(n + 1) = 812 | 1 n = 28"),
    q("The sum of the 4th and 8th terms of an AP is 24, and the sum of the 6th and 10th terms is 44.\n(i) Find the first term and the common difference.\n(ii) Write the first three terms.\n(iii) Is 100 a term of this AP? Justify.", "(i) (a + 3d) + (a + 7d) = 24 gives a + 5d = 12.\n(a + 5d) + (a + 9d) = 44 gives a + 7d = 22.\n2d = 10, so d = 5 and a = 12 − 25 = −13.\n(ii) −13, −8, −3\n(iii) −13 + (n − 1)5 = 100 gives n − 1 = 113/5, which is not a whole number. So 100 is not a term.", "1 Both equations | 1½ d = 5 and a = −13 | 1 −13, −8, −3 | 1½ Not a term, with working"),
  ],
  cases: [
    caseStudy("Seats in an open-air theatre", "An open-air theatre has 18 seats in the first row, 22 in the second row, 26 in the third row, and so on. There are 20 rows.",
      ["What is the common difference of this AP?", "4"],
      ["Write an expression for the number of seats in the nth row.", "18 + (n − 1)4 = 4n + 14"],
      ["How many seats are in the last row?", "t₂₀ = 4 × 20 + 14 = 94 seats", "1 Correct substitution n = 20 | 1 94 seats"],
      ["Which row has 62 seats?", "4n + 14 = 62\n4n = 48\nn = 12, the 12th row", "1 Correct equation | 1 12th row"]),
    caseStudy("Growing bacteria", "The number of bacteria in a culture doubles every hour. At the start there are 30 bacteria.",
      ["How many bacteria are there at the end of the 2nd hour?", "30 × 2² = 120"],
      ["What is the common ratio of the sequence of numbers at the end of each hour?", "2"],
      ["Write a formula for the number at the end of the nth hour and use it for n = 6.", "Number = 30 × 2ⁿ\nFor n = 6: 30 × 64 = 1920", "1 30 × 2ⁿ | 1 1920"],
      ["At the end of which hour will there first be more than 3000 bacteria?", "30 × 2ⁿ > 3000 means 2ⁿ > 100.\n2⁶ = 64 and 2⁷ = 128, so at the end of the 7th hour (3840 bacteria).", "1 2ⁿ > 100 | 1 7th hour"]),
  ],
};
