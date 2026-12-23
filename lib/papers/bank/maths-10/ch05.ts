import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 5, Arithmetic Progressions. */
export const ch05: BankChapter = {
  match: /progression/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The common difference of the AP 7, 3, −1, −5, … is", "−4", "4", "3", "−3", "3 − 7 = −4."),
    mcq("The 10th term of the AP 2, 7, 12, … is", "47", "52", "45", "50", "a₁₀ = 2 + 9 × 5 = 47."),
    mcq("Which term of the AP 21, 18, 15, … is −81?", "35th", "34th", "33rd", "36th", "21 − 3(n − 1) = −81 gives n − 1 = 34, so n = 35."),
    mcq("The sum of the first 20 natural numbers is", "210", "200", "190", "420", "S = 20 × 21/2 = 210."),
    mcq("If k, 2k − 1 and 2k + 1 are three consecutive terms of an AP, then k is", "3", "2", "1", "−3", "2(2k − 1) = k + 2k + 1 gives k = 3."),
    mcq("The 11th term from the end of the AP 10, 7, 4, …, −62 is", "−32", "−29", "−35", "16", "Counting back from −62 with difference 3: −62 + 10 × 3 = −32."),
    mcq("In an AP, a = 5, d = 3 and aₙ = 50. Then n is", "16", "15", "17", "14", "5 + 3(n − 1) = 50 gives n = 16."),
    mcq("If the sum of the first n terms of an AP is 3n² + 5n, its common difference is", "6", "3", "8", "5", "S₁ = 8 and S₂ = 22, so a₂ = 14 and d = 14 − 8 = 6."),
    mcq("The number of two-digit numbers divisible by 3 is", "30", "33", "29", "31", "12, 15, …, 99: 12 + 3(n − 1) = 99 gives n = 30."),
    mcq("If 7 times the 7th term of an AP is equal to 11 times its 11th term, its 18th term is", "0", "7", "11", "18", "7(a + 6d) = 11(a + 10d) gives 4a + 68d = 0, so a + 17d = 0."),
  ],
  ar: [
    ar("The 10th term of the AP 5, 8, 11, … is 32.", "The sum of the first n terms of an AP is n/2 [2a + (n − 1)d].", 1, "a₁₀ = 5 + 9 × 3 = 32. The reason is a true formula, but it is for a sum and does not give the 10th term."),
    ar("The sum of the first n odd natural numbers is n(n + 1).", "The first n odd natural numbers form an AP with a = 1 and d = 2.", 3, "The sum is n/2 [2 + 2(n − 1)] = n², so the assertion is false."),
  ],
  two: [
    q("Is 184 a term of the AP 3, 7, 11, …? Give a reason.", "3 + 4(n − 1) = 184 gives n − 1 = 181/4, which is not a whole number.\nSo 184 is not a term.", "1 Equation | 1 n is not a whole number, so no"),
    q("The 3rd term of an AP is 5 and the 7th term is 9. Find the AP.", "a + 2d = 5 and a + 6d = 9, so d = 1 and a = 3\nThe AP is 3, 4, 5, 6, …", "1 a = 3, d = 1 | 1 3, 4, 5, …"),
    q("Find the sum of the first 22 terms of the AP 8, 3, −2, …", "S = 22/2 [16 + 21 × (−5)] = 11 × (−89)\n= −979", "1 Formula with values | 1 −979"),
    q("How many terms are there in the AP 7, 13, 19, …, 205?", "7 + 6(n − 1) = 205\nn − 1 = 33, so n = 34", "1 Equation | 1 34"),
    q("The sum of three numbers in AP is 21 and the product of the first and third is 40. Find the numbers.", "Let them be a − d, a, a + d. 3a = 21, so a = 7.\n49 − d² = 40, so d = ±3. The numbers are 4, 7, 10 (or 10, 7, 4).", "1 a = 7 | 1 4, 7, 10"),
  ],
  three: [
    q("Find the sum of all multiples of 7 between 100 and 300.", "First 105, last 294, d = 7\n105 + 7(n − 1) = 294, so n = 28\nS = 28/2 (105 + 294) = 14 × 399 = 5586", "1 105 and 294 | 1 n = 28 | 1 5586"),
    q("How many terms of the AP 9, 17, 25, … must be taken to get a sum of 636?", "n/2 [18 + 8(n − 1)] = 636\n4n² + 5n − 636 = 0, so (n − 12)(4n + 53) = 0\nn = 12", "1 Equation | 1 4n² + 5n − 636 = 0 | 1 n = 12"),
    q("The 17th term of an AP is 5 more than twice its 8th term. The 11th term is 43. Find its nth term.", "a + 16d = 2(a + 7d) + 5, so a = 2d − 5\na + 10d = 43, so 12d = 48, d = 4 and a = 3\naₙ = 3 + 4(n − 1) = 4n − 1", "1 a = 2d − 5 | 1 a = 3, d = 4 | 1 4n − 1"),
    q("The sum of the first 7 terms of an AP is 49 and of the first 17 terms is 289. Find the sum of its first n terms.", "7/2 (2a + 6d) = 49 gives a + 3d = 7\n17/2 (2a + 16d) = 289 gives a + 8d = 17\nd = 2, a = 1, so Sₙ = n/2 [2 + 2(n − 1)] = n²", "1 Two equations | 1 a = 1, d = 2 | 1 n²"),
    q("The sum of the first n terms of an AP is 4n − n². Find its first term, second term and nth term.", "a = S₁ = 3\nS₂ = 4, so a₂ = 4 − 3 = 1 and d = −2\naₙ = 3 − 2(n − 1) = 5 − 2n", "1 First term 3 | 1 Second term 1 | 1 5 − 2n"),
  ],
  five: [
    q("200 logs are stacked with 20 logs in the bottom row, 19 in the next row, 18 in the row above and so on.\n(i) In how many rows are the logs placed?\n(ii) How many logs are in the top row?", "(i) a = 20, d = −1, Sₙ = 200\nn/2 [40 − (n − 1)] = 200, so n² − 41n + 400 = 0\n(n − 16)(n − 25) = 0, so n = 16 or 25\nFor n = 25 the last row has 20 − 24 = −4 logs, which is not possible. So there are 16 rows.\n(ii) Top row = 20 − 15 = 5 logs", "1 Equation | 1 n² − 41n + 400 = 0 | 1 16 or 25 | 1 Rejects 25, with reason | 1 5 logs"),
    q("(i) Derive the formula for the sum of the first n terms of an AP with first term a and common difference d.\n(ii) Use it to find the sum of the first 40 positive integers divisible by 6.", "(i) S = a + (a + d) + … + [a + (n − 1)d]\nWritten in reverse: S = [a + (n − 1)d] + … + a\nAdding term by term, each of the n pairs is 2a + (n − 1)d, so 2S = n[2a + (n − 1)d]\nS = n/2 [2a + (n − 1)d]\n(ii) a = 6, d = 6, n = 40\nS = 20 [12 + 234] = 4920", "1 Sum written both ways | 1 2S = n[2a + (n − 1)d] | 1 Formula | 1 Correct values | 1 4920"),
    q("The ratio of the 11th term to the 18th term of an AP is 2 : 3. Find (i) the ratio of the 5th term to the 21st term, (ii) the ratio of the sum of the first 5 terms to the sum of the first 21 terms.", "(a + 10d)/(a + 17d) = 2/3\n3a + 30d = 2a + 34d, so a = 4d\n(i) (a + 4d)/(a + 20d) = 8d/24d = 1 : 3\n(ii) S₅ = 5/2 (2a + 4d) = 5/2 × 12d = 30d\nS₂₁ = 21/2 (2a + 20d) = 21/2 × 28d = 294d\nRatio = 30 : 294 = 5 : 49", "1½ a = 4d | 1 1 : 3 | 1 S₅ = 30d | 1 S₂₁ = 294d | ½ 5 : 49"),
  ],
  cases: [
    caseStudy("Saving for a bicycle", "Kavya saves ₹ 100 in the first month, ₹ 150 in the second, ₹ 200 in the third and so on, increasing her saving by ₹ 50 every month. She wants to buy a bicycle that costs ₹ 4500.",
      ["What is the common difference of the AP formed by her monthly savings?", "₹ 50"],
      ["How much does she save in the 6th month?", "100 + 5 × 50 = ₹ 350"],
      ["How much has she saved in all after 10 months?", "S = 10/2 [200 + 9 × 50] = 5 × 650\n= ₹ 3250", "1 Formula with values | 1 ₹ 3250"],
      ["After how many months will she have exactly ₹ 4500?", "n/2 [200 + 50(n − 1)] = 4500 gives n² + 3n − 180 = 0\n(n − 12)(n + 15) = 0, so 12 months", "1 n² + 3n − 180 = 0 | 1 12 months"]),
    caseStudy("Seats in an auditorium", "The first row of an auditorium has 20 seats, and each row behind has 2 seats more than the row in front of it. There are 25 rows.",
      ["How many seats are in the 2nd row?", "22"],
      ["Which row has 50 seats?", "20 + 2(n − 1) = 50 gives n = 16, the 16th row"],
      ["Find the total number of seats.", "S = 25/2 [40 + 24 × 2] = 25/2 × 88\n= 1100 seats", "1 Formula with values | 1 1100"],
      ["How many seats are in the last row? How many more is this than in the middle (13th) row?", "a₂₅ = 20 + 48 = 68\na₁₃ = 20 + 24 = 44, so 24 more", "1 68 | 1 24"]),
  ],
};
