import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 7, The Mathematics of Maybe: Introduction to Probability. */
export const ch07: BankChapter = {
  match: /probability|maybe/i,
  mcq: [
    mcq("Which of these cannot be the probability of an event?", "1.2", "0", "0.75", "1", "A probability is always from 0 to 1."),
    mcq("A fair die is rolled once. The probability of getting a number greater than 4 is", "1/3", "1/2", "2/3", "1/6", "The favourable outcomes are 5 and 6: 2/6 = 1/3."),
    mcq("A coin is tossed 200 times and heads comes up 112 times. The experimental probability of tails is", "0.44", "0.56", "0.5", "0.88", "Tails came 200 − 112 = 88 times: 88/200 = 0.44."),
    mcq("Two coins are tossed together. The probability of getting at least one head is", "3/4", "1/4", "1/2", "2/3", "S = {HH, HT, TH, TT}; three outcomes have at least one head."),
    mcq("A letter is chosen at random from the word PEACE. The probability that it is E is", "2/5", "1/5", "1/4", "3/5", "There are 5 letters and 2 of them are E."),
    mcq("The number of outcomes in the sample space when a die is rolled and a coin is tossed together is", "12", "8", "6", "36", "6 outcomes for the die × 2 for the coin = 12."),
    mcq("The probability of an event that is certain to happen is", "1", "0", "1/2", "100", "A certain event has probability 1."),
    mcq("A bag has 3 red, 2 blue and 1 green ball. The probability that a ball picked at random is not red is", "1/2", "1/3", "2/3", "1/6", "3 of the 6 balls are not red: 3/6 = 1/2."),
    mcq("Cards numbered 1 to 20 are mixed and one is drawn. The probability that its number is a multiple of 6 is", "3/20", "1/5", "6/20", "1/10", "The multiples are 6, 12 and 18: 3 out of 20."),
    mcq("Which experiment has equally likely outcomes?", "Rolling a fair six-sided die", "Tossing a paper cup and seeing how it lands", "Trying to start an old car", "Picking a ball from 3 red and 7 blue balls and noting its colour", "Each face of a fair die has the same chance."),
  ],
  ar: [
    ar("If a fair die is rolled 12 times, the number 3 must come up exactly 2 times.", "The theoretical probability of getting 3 on a fair die is 1/6.", 3, "1/6 is only what we expect in the long run. In 12 rolls the number of 3s can be different, so A is false."),
    ar("The probability of getting a number less than 7 on a six-sided die is 1.", "An event that includes every outcome of the sample space is certain.", 0, "Every outcome from 1 to 6 is less than 7, so the event is certain and its probability is 1."),
  ],
  two: [
    q("Three coins are tossed together. Write the sample space and find the probability of getting exactly two heads.", "S = {HHH, HHT, HTH, THH, HTT, THT, TTH, TTT}: 8 outcomes.\nExactly two heads: HHT, HTH, THH.\nProbability = 3/8.", "1 Sample space of 8 outcomes | 1 3/8"),
    q("In a sample of 30 sweets from a large bag, 7 are yellow. If the bag has 600 sweets, estimate the number of yellow sweets.", "Experimental probability of yellow = 7/30.\nEstimate = (7/30) × 600 = 140 sweets.", "1 7/30 | 1 140 sweets"),
    q("A number is chosen at random from 1 to 25. Find the probability that it is a prime number.", "Primes: 2, 3, 5, 7, 11, 13, 17, 19, 23, which is 9 numbers.\nProbability = 9/25.", "1 Lists the 9 primes | 1 9/25"),
    q("A die is rolled 60 times and the number 5 comes up 14 times. Find the experimental and the theoretical probability of getting 5. Why are they different?", "Experimental = 14/60 = 7/30. Theoretical = 1/6.\nThey differ because results in a limited number of trials vary by chance; with many more rolls they get closer.", "½ 7/30 | ½ 1/6 | 1 Correct reason"),
    q("A bag has red and blue balls only. The probability of picking a red ball is 0.35. The bag has 40 balls. Find the probability of picking a blue ball and the number of blue balls.", "P(blue) = 1 − 0.35 = 0.65\nBlue balls = 0.65 × 40 = 26", "1 0.65 | 1 26 balls"),
  ],
  three: [
    q("At a fair there are 3 snacks (samosa, pakora, bhaji) and 2 drinks (chai, lassi). A person picks one snack and one drink at random.\n(i) Write the sample space.\n(ii) Find the probability of picking samosa with lassi.\n(iii) Find the probability of not picking bhaji.", "(i) (samosa, chai), (samosa, lassi), (pakora, chai), (pakora, lassi), (bhaji, chai), (bhaji, lassi)\n(ii) 1/6\n(iii) 4 outcomes do not have bhaji: 4/6 = 2/3", "1 All 6 pairs | 1 1/6 | 1 2/3"),
    q("Two dice are rolled together. Find the probability that\n(i) the sum is 8,\n(ii) both dice show the same number,\n(iii) the sum is more than 12.", "There are 36 outcomes.\n(i) (2,6), (3,5), (4,4), (5,3), (6,2): 5/36\n(ii) 6 doubles: 6/36 = 1/6\n(iii) The greatest sum is 12, so the probability is 0.", "1 5/36 | 1 1/6 | 1 0 with reason"),
    q("A tyre company checked how far 1000 tyres lasted. 20 lasted less than 4000 km, 210 lasted 4000 to 9000 km, 325 lasted 9001 to 14000 km and 445 lasted more than 14000 km. Find the probability that a tyre lasts\n(i) more than 14000 km,\n(ii) from 4000 to 14000 km.\n(iii) Out of 5000 new tyres, about how many will last less than 4000 km?", "(i) 445/1000 = 0.445\n(ii) (210 + 325)/1000 = 535/1000 = 0.535\n(iii) (20/1000) × 5000 = 100 tyres", "1 0.445 | 1 0.535 | 1 100 tyres"),
    q("Basket A has one apple and two oranges. Basket B has one banana and one mango. One fruit is picked at random from each basket. List all the outcomes (or draw a tree diagram) and find the probability of getting an orange and a mango.", "Calling the oranges O₁ and O₂, the outcomes are:\n(apple, banana), (apple, mango), (O₁, banana), (O₁, mango), (O₂, banana), (O₂, mango).\nThere are 6 equally likely outcomes and 2 of them have an orange and a mango.\nProbability = 2/6 = 1/3.", "1½ All 6 equally likely outcomes or a correct tree | ½ Counts 2 favourable outcomes | 1 1/3"),
    q("Cards numbered 11 to 40 are put in a box and one is drawn at random. Find the probability that the number is\n(i) a perfect square,\n(ii) divisible by 7,\n(iii) an even number.", "There are 30 cards.\n(i) 16, 25, 36: 3/30 = 1/10\n(ii) 14, 21, 28, 35: 4/30 = 2/15\n(iii) 12, 14, …, 40: 15/30 = 1/2", "1 1/10 | 1 2/15 | 1 1/2"),
  ],
  five: [
    q("A basket has 4 red balls and 5 blue balls. One ball is drawn and kept aside, and then a second ball is drawn. Draw a tree diagram (or describe its branches) and find the probability of getting\n(i) a red ball and then a blue ball,\n(ii) two blue balls,\n(iii) two balls of the same colour.", "First draw: red 4/9, blue 5/9.\nAfter red: red 3/8, blue 5/8. After blue: red 4/8, blue 4/8.\n(i) (4/9) × (5/8) = 20/72 = 5/18\n(ii) (5/9) × (4/8) = 20/72 = 5/18\n(iii) Two red: (4/9) × (3/8) = 12/72. Same colour = 12/72 + 20/72 = 32/72 = 4/9", "1½ Tree with all correct branches | 1 5/18 | 1 5/18 | 1½ Two red 12/72 and total 4/9"),
    q("Two dice, one red and one white, are rolled together.\n(i) How many outcomes are in the sample space?\nFind the probability that\n(ii) the sum is a prime number greater than 5,\n(iii) the product is 12,\n(iv) the red die shows a greater number than the white die.", "(i) 36\n(ii) The sum is 7 or 11. Sum 7: 6 outcomes; sum 11: 2 outcomes. Probability = 8/36 = 2/9.\n(iii) (2,6), (3,4), (4,3), (6,2): 4/36 = 1/9\n(iv) 6 outcomes have equal numbers. The other 30 split equally, so 15 have red greater. Probability = 15/36 = 5/12.", "½ 36 | 1½ Sums 7 and 11, 2/9 | 1½ Four outcomes, 1/9 | 1½ 15 outcomes, 5/12"),
    q("A survey asked 50 students how they come to school: 18 walk, 12 cycle, 15 come by bus and the rest come by car.\n(i) How many come by car?\n(ii) Find the relative frequency of each way.\n(iii) What should the four relative frequencies add up to? Why?\n(iv) The school has 900 students. Estimate how many cycle.", "(i) 50 − 45 = 5\n(ii) Walk 18/50 = 0.36, cycle 12/50 = 0.24, bus 15/50 = 0.30, car 5/50 = 0.10\n(iii) 1, because every student in the survey is counted in exactly one way.\n(iv) 0.24 × 900 = 216 students", "½ 5 | 2 Four relative frequencies (½ each) | 1 Sum 1 with reason | 1½ 216 students"),
  ],
  cases: [
    caseStudy("Spin the arrow", "At a school fête, an arrow is spun and comes to rest pointing at one of the numbers 1, 2, 3, 4, 5, 6, 7, 8. All eight results are equally likely. A player wins a pencil for a multiple of 3 and a book for the number 8.",
      ["What is the probability of winning a book?", "1/8"],
      ["What is the probability that the arrow points at an odd number?", "4/8 = 1/2"],
      ["What is the probability of winning a prize?", "Winning numbers: 3, 6 (pencil) and 8 (book), which is 3 numbers.\nProbability = 3/8.", "1 Winning numbers 3, 6 and 8 | 1 3/8"],
      ["If 400 students play once each, about how many pencils will be given away?", "P(pencil) = 2/8 = 1/4.\nAbout 400 × 1/4 = 100 pencils.", "1 1/4 | 1 100 pencils"]),
    caseStudy("Will the bus be late?", "Nila notes whether her school bus is late. In 60 school days, the bus was on time on 42 days, less than 10 minutes late on 12 days and 10 minutes or more late on 6 days.",
      ["What is the experimental probability that the bus is on time?", "42/60 = 7/10 or 0.7"],
      ["What is the probability that it is 10 minutes or more late?", "6/60 = 1/10 or 0.1"],
      ["There are 200 school days in the year. On about how many days will the bus be late?", "P(late) = 18/60 = 0.3.\n0.3 × 200 = 60 days.", "1 0.3 | 1 60 days"],
      ["Nila's friend watched the same bus for only 5 days and says it is never late. Whose estimate is more reliable? Why?", "Nila's, because experimental probability gets more reliable with more trials, and she observed 60 days while her friend observed only 5.", "1 Nila's estimate | 1 More trials give a more reliable estimate"]),
  ],
};
