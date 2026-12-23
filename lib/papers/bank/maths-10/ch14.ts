import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 14, Probability. */
export const ch14: BankChapter = {
  match: /probability/i,
  stretch: { mcq: [6, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("A die is thrown once. The probability of getting a prime number is", "1/2", "1/3", "2/3", "1/6", "The primes are 2, 3 and 5: 3/6 = 1/2."),
    mcq("Which of these cannot be the probability of an event?", "1.5", "0.7", "2/3", "15%", "A probability is never more than 1."),
    mcq("If P(E) = 0.05, then P(not E) is", "0.95", "0.05", "0.5", "1.05", "P(E) + P(not E) = 1."),
    mcq("A card is drawn from a well-shuffled pack of 52 cards. The probability that it is a king is", "1/13", "1/52", "4/13", "1/4", "There are 4 kings: 4/52 = 1/13."),
    mcq("A bag has 3 red and 5 black balls. The probability of drawing a ball that is not red is", "5/8", "3/8", "3/5", "1/8", "5 of the 8 balls are not red."),
    mcq("Two coins are tossed together. The probability of getting at least one head is", "3/4", "1/4", "1/2", "1", "HH, HT and TH out of 4 outcomes."),
    mcq("The probability of an event that is certain to happen is", "1", "0", "0.5", "100", "All the outcomes are favourable, so the probability is 1."),
    mcq("A letter is chosen at random from the word MATHEMATICS. The probability that it is a vowel is", "4/11", "3/11", "5/11", "4/8", "The vowels are A, E, A, I: 4 out of 11 letters."),
    mcq("In a lottery there are 10 prizes and 25 blanks. The probability of getting a prize is", "2/7", "2/5", "5/7", "1/10", "10/(10 + 25) = 2/7."),
    mcq("Two dice are thrown together. The probability that the sum is 9 is", "1/9", "1/6", "1/12", "5/36", "(3, 6), (4, 5), (5, 4), (6, 3): 4/36 = 1/9."),
  ],
  ar: [
    ar("When a fair die is thrown, the probability of getting a number greater than 6 is 0.", "The sum of the probabilities of all the elementary events of an experiment is 1.", 1, "The event is impossible, so its probability is 0. The reason is true but does not explain this."),
    ar("When two coins are tossed together, the probability of getting two heads is 1/3.", "When two coins are tossed together there are four equally likely outcomes: HH, HT, TH and TT.", 3, "Only one of the four outcomes is HH, so the probability is 1/4. The assertion is false."),
  ],
  two: [
    q("A box contains 5 red, 8 white and 4 green marbles. One marble is taken out at random. Find the probability that it is (i) white, (ii) not green.", "Total = 17\n(i) 8/17\n(ii) 13/17", "1 8/17 | 1 13/17"),
    q("A card is drawn at random from a pack of 52 cards. Find the probability of getting (i) a red face card, (ii) a spade.", "(i) There are 6 red face cards: 6/52 = 3/26\n(ii) 13/52 = 1/4", "1 3/26 | 1 1/4"),
    q("12 defective pens are mixed with 132 good ones. One pen is taken out at random. Find the probability that it is a good one.", "Total = 144\nP(good) = 132/144 = 11/12", "1 Total 144 | 1 11/12"),
    q("A number is chosen at random from 1 to 20. Find the probability that it is divisible by 3 or by 5.", "3, 6, 9, 12, 15, 18, 5, 10, 20: 9 numbers\nProbability = 9/20", "1 9 favourable numbers | 1 9/20"),
    q("A bag contains 5 red balls and some blue balls. The probability of drawing a blue ball is double that of drawing a red ball. Find the number of blue balls.", "Let there be x blue balls. x/(5 + x) = 2 × 5/(5 + x)\nx = 10", "1 Equation | 1 10"),
  ],
  three: [
    q("Three coins are tossed together. Find the probability of getting (i) exactly two heads, (ii) at least two heads, (iii) no head.", "There are 8 equally likely outcomes: HHH, HHT, HTH, THH, HTT, THT, TTH, TTT.\n(i) 3/8\n(ii) 4/8 = 1/2\n(iii) 1/8", "1 3/8 | 1 1/2 | 1 1/8"),
    q("A box contains 90 discs numbered from 1 to 90. One disc is drawn at random. Find the probability that it bears (i) a two-digit number, (ii) a perfect square, (iii) a number divisible by 5.", "(i) 81/90 = 9/10\n(ii) 1, 4, 9, …, 81 are 9 numbers: 9/90 = 1/10\n(iii) 18/90 = 1/5", "1 9/10 | 1 1/10 | 1 1/5"),
    q("The king, queen and jack of clubs are removed from a pack of 52 cards and the rest are shuffled. A card is drawn at random. Find the probability that it is (i) a club, (ii) a queen, (iii) a red card.", "49 cards are left.\n(i) 10/49\n(ii) 3/49\n(iii) 26/49", "1 10/49 | 1 3/49 | 1 26/49"),
    q("A box contains 12 balls, of which x are black. If one ball is drawn at random, find the probability that it is black. If 6 more black balls are put in the box, the probability becomes double. Find x.", "P(black) = x/12\n(x + 6)/18 = 2 × x/12 = x/6\nx + 6 = 3x, so x = 3", "1 x/12 | 1 (x + 6)/18 = x/6 | 1 x = 3"),
    q("Two dice are thrown at the same time. Find the probability that (i) 5 will not come up on either of them, (ii) 5 will come up at least once, (iii) the two numbers are the same.", "36 outcomes\n(i) 5 × 5 = 25 outcomes: 25/36\n(ii) 1 − 25/36 = 11/36\n(iii) 6/36 = 1/6", "1 25/36 | 1 11/36 | 1 1/6"),
  ],
  five: [
    q("Two dice, one blue and one grey, are thrown at the same time. Find the probability that the sum of the two numbers is (i) 8, (ii) 13, (iii) at most 12, (iv) 7. (v) Which sum is the most likely?", "36 equally likely outcomes\n(i) (2, 6), (3, 5), (4, 4), (5, 3), (6, 2): 5/36\n(ii) 0\n(iii) 1\n(iv) 6/36 = 1/6\n(v) 7, as it has the most outcomes (6)", "1 5/36 | 1 0 | 1 1 | 1 1/6 | 1 7, with reason"),
    q("A piggy bank contains one hundred 50p coins, fifty ₹ 1 coins, twenty ₹ 2 coins and ten ₹ 5 coins. One coin falls out when it is turned upside down, and every coin is equally likely to fall. Find the probability that it (i) is a 50p coin, (ii) is not a ₹ 5 coin, (iii) is worth at least ₹ 2. (iv) Find the total value of the money in the bank.", "Total coins = 180\n(i) 100/180 = 5/9\n(ii) 170/180 = 17/18\n(iii) 30/180 = 1/6\n(iv) 50 + 50 + 40 + 50 = ₹ 190", "1 Total 180 | 1 5/9 | 1 17/18 | 1 1/6 | 1 ₹ 190"),
    q("A jar contains 24 marbles, some green and the others blue. A marble is drawn at random.\n(i) If the probability that it is green is 2/3, find the number of green and blue marbles.\n(ii) How many blue marbles must be added so that the probability of drawing a green marble becomes 1/2?\n(iii) After this, two green marbles are lost. Find the new probability of drawing a blue marble.", "(i) Green = 2/3 × 24 = 16; blue = 8\n(ii) 16/(24 + x) = 1/2, so x = 8\n(iii) Now there are 14 green and 16 blue marbles, 30 in all.\nP(blue) = 16/30 = 8/15", "1 16 green | 1 8 blue | 1 Equation | 1 8 marbles added | 1 8/15"),
  ],
  cases: [
    caseStudy("The spinning wheel", "At a school fair a wheel is divided into 8 equal parts numbered 1 to 8. A player spins it and an arrow points to one of the numbers, each equally likely.",
      ["What is the probability that the arrow points to 8?", "1/8"],
      ["What is the probability that it points to an odd number?", "4/8 = 1/2"],
      ["A player wins if the number is greater than 2 and even. Find the probability of winning.", "Favourable numbers: 4, 6, 8\nProbability = 3/8", "1 4, 6, 8 | 1 3/8"],
      ["Find the probability of getting a number less than 9, and of getting a factor of 8.", "Less than 9: 8/8 = 1\nFactors of 8 are 1, 2, 4, 8: 4/8 = 1/2", "1 1 | 1 1/2"]),
    caseStudy("The class library", "A class library has 60 books: 24 storybooks, 18 books on Science, 12 biographies and 6 comics. A student picks one book without looking.",
      ["What is the probability that it is a biography?", "12/60 = 1/5"],
      ["What is the probability that it is not a comic?", "54/60 = 9/10"],
      ["Find the probability that it is a storybook or a book on Science.", "24 + 18 = 42 books\n42/60 = 7/10", "1 42 | 1 7/10"],
      ["10 more comics are bought and 5 storybooks are given away. Find the new probability of picking a comic.", "Comics = 16; total = 60 + 10 − 5 = 65\nProbability = 16/65", "1 Total 65 | 1 16/65"]),
  ],
};
