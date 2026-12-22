import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 2, Introduction to Linear Polynomials. */
export const ch02: BankChapter = {
  match: /linear polynomial|^polynomials?$/i,
  mcq: [
    mcq("The degree of the polynomial 5x³ − 4x² + 7x − 9 is", "3", "5", "4", "1", "The degree is the highest power of the variable, which is 3."),
    mcq("The coefficient of x² in x⁴ − 3x³ + 6x² − 2x + 7 is", "6", "−3", "−2", "7", "The term with x² is 6x², so its coefficient is 6."),
    mcq("Which of these is a linear polynomial?", "7 − 3x", "x² + 1", "5", "2x³ − x", "A linear polynomial has degree 1. The number 5 has degree 0."),
    mcq("If p(x) = 5x − 3, then p(−1) is", "−8", "2", "−2", "8", "p(−1) = 5(−1) − 3 = −8."),
    mcq("The slope of the line y = −3x + 4 is", "−3", "4", "3", "−4", "In y = ax + b the slope is a, here −3."),
    mcq("The line y = 2x − 5 cuts the y-axis at", "(0, −5)", "(−5, 0)", "(0, 2)", "(0, 5)", "On the y-axis x = 0, so y = 2(0) − 5 = −5."),
    mcq("A water tank holds 900 litres. Water is used at 40 litres per hour. The water left after t hours is", "900 − 40t litres", "900 + 40t litres", "40t − 900 litres", "860t litres", "40t litres are used in t hours, so 900 − 40t litres are left."),
    mcq("Which of these lines is parallel to y = 4x + 1?", "y = 4x − 7", "y = −4x + 1", "y = x + 4", "y = x/4 + 1", "Parallel lines have the same slope, here 4."),
    mcq("The cost of a journey is C(d) = 100 + 60d rupees for d km. The cost is ₹700 when d is", "10 km", "12 km", "7 km", "13 km", "100 + 60d = 700 gives 60d = 600, so d = 10."),
    mcq("Which pattern shows linear decay?", "₹600 balance going down by ₹15 each day", "₹600 balance going up by ₹15 each day", "A balance that halves every day", "A balance that doubles every day", "Linear decay means going down by the same amount in equal intervals."),
  ],
  ar: [
    ar("h(t) = 3 − 0.5t represents linear decay.", "The value of h decreases by the same amount, 0.5, each time t increases by 1.", 0, "A constant decrease over equal intervals is exactly what linear decay means."),
    ar("The lines y = 2x + 3 and y = 2x − 1 meet at one point.", "Lines with the same slope and different y-intercepts are parallel.", 3, "Both lines have slope 2 and different intercepts, so they are parallel and never meet."),
  ],
  two: [
    q("The present age of Salma's mother is three times Salma's present age. After 5 years the sum of their ages will be 70 years. Find their present ages.", "Let Salma's age be x years. Her mother's age is 3x years.\n(x + 5) + (3x + 5) = 70\n4x + 10 = 70, so x = 15.\nSalma is 15 years old and her mother is 45 years old.", "1 Correct equation (x + 5) + (3x + 5) = 70 | ½ x = 15 | ½ Ages 15 years and 45 years"),
    q("If p(x) = 7x² − 4x + 6, find p(−3) and p(0).", "p(−3) = 7(9) − 4(−3) + 6 = 63 + 12 + 6 = 81\np(0) = 0 − 0 + 6 = 6", "1½ p(−3) = 81 with substitution shown | ½ p(0) = 6"),
    q("The line y = ax + 6 passes through the point (2, −4). Find a, and write the slope and y-intercept of the line.", "−4 = 2a + 6, so 2a = −10 and a = −5.\nThe line is y = −5x + 6: slope −5, y-intercept 6.", "½ Substitutes the point | ½ a = −5 | 1 Slope −5 and y-intercept 6"),
    q("The length of a rectangle is 3 cm more than twice its width. Its perimeter is 24 cm. Find its length and width.", "Let the width be w cm. Length = 2w + 3.\n2(w + 2w + 3) = 24\n3w + 3 = 12, so w = 3.\nWidth 3 cm, length 9 cm.", "1 Correct equation | ½ w = 3 cm | ½ Length = 9 cm"),
    q("Find the point where the line y = 3x − 12 cuts the x-axis and the point where it cuts the y-axis.", "On the x-axis y = 0: 3x − 12 = 0, so x = 4. The point is (4, 0).\nOn the y-axis x = 0: y = −12. The point is (0, −12).", "1 (4, 0) with y = 0 used | 1 (0, −12) with x = 0 used"),
  ],
  three: [
    q("A mobile phone is bought for ₹10,000. Its value goes down by ₹800 every year.\n(i) Write an expression for its value v after t years.\n(ii) Find its value after 3 years.\n(iii) After how many years will its value be ₹4,400?", "(i) v = 10000 − 800t\n(ii) v = 10000 − 2400 = ₹7,600\n(iii) 10000 − 800t = 4400, 800t = 5600, t = 7 years", "1 v = 10000 − 800t | 1 ₹7,600 | 1 7 years"),
    q("The monthly bill ₹y of a learning app depends on the number of modules used, x, as y = ax + b. The bill was ₹400 for 10 modules and ₹500 for 14 modules. Find a and b, and say what each one stands for.", "10a + b = 400 and 14a + b = 500.\nSubtracting: 4a = 100, so a = 25.\nb = 400 − 250 = 150.\na = ₹25 is the cost of each module and b = ₹150 is the fixed monthly fee.", "1 Correct pair of equations | 1 a = 25 and b = 150 | 1 a is the cost per module, b is the fixed fee"),
    q("The digits of a two-digit number differ by 3. When the digits are interchanged and the new number is added to the original number, the sum is 143. Find the number. How many answers are there?", "Let the smaller digit be x and the other x + 3.\nOne number is 10(x + 3) + x = 11x + 30 and the other is 10x + (x + 3) = 11x + 3.\nSum: 22x + 33 = 143, so 22x = 110 and x = 5.\nThe digits are 5 and 8. The number is 85 or 58, so there are two answers.", "1 Both numbers written in terms of x | 1 Equation 22x + 33 = 143 and x = 5 | 1 The number is 85 or 58 (two answers)"),
    q("Water in a tank is 3 m high at the start of summer. Its height after t months is h(t) = 3 − 0.5t metres.\n(i) Find the height after 4 months.\n(ii) After how many months is the tank empty?\n(iii) Why does this show linear decay?", "(i) h(4) = 3 − 2 = 1 m\n(ii) 3 − 0.5t = 0, so t = 6 months\n(iii) The height falls by the same amount, 0.5 m, every month.", "1 1 m | 1 6 months | 1 Falls by a constant 0.5 m each month"),
    q("A positive number is 5 times another number. If 21 is added to both, one of the new numbers becomes twice the other new number. Find the two numbers.", "Let the numbers be x and 5x.\nNew numbers: x + 21 and 5x + 21.\n5x + 21 = 2(x + 21)\n5x + 21 = 2x + 42\n3x = 21, so x = 7.\nThe numbers are 7 and 35.\nCheck: 28 and 56.", "1 Correct equation 5x + 21 = 2(x + 21) | 1 x = 7 | 1 Numbers 7 and 35"),
  ],
  five: [
    q("The temperature in degrees Fahrenheit (y) and degrees Celsius (x) are connected by y = ax + b. Ice melts at 0 °C, which is 32 °F, and water boils at 100 °C, which is 212 °F.\n(i) Find a and b.\n(ii) Convert 35 °C to °F.\n(iii) Convert 14 °F to °C.\n(iv) At what temperature are both readings the same number?", "(i) When x = 0, y = 32, so b = 32.\nWhen x = 100, y = 212: 100a + 32 = 212, so a = 180/100 = 9/5.\ny = (9/5)x + 32.\n(ii) y = (9/5)(35) + 32 = 63 + 32 = 95 °F\n(iii) 14 = (9/5)x + 32, (9/5)x = −18, x = −10 °C\n(iv) x = (9/5)x + 32, −(4/5)x = 32, x = −40. Both read −40.", "½ b = 32 | 1 a = 9/5 with working | 1 95 °F | 1 −10 °C | 1½ Forms x = (9/5)x + 32 and gets −40"),
    q("Consider the line y = 2x − 6.\n(i) Complete a table of values for x = 0, 1, 3 and 5.\n(ii) Write its slope and y-intercept.\n(iii) Find the area of the triangle formed by this line and the two axes.\n(iv) Write the equation of the line parallel to it that passes through the origin.", "(i) x = 0, y = −6; x = 1, y = −4; x = 3, y = 0; x = 5, y = 4.\n(ii) Slope 2, y-intercept −6.\n(iii) The line meets the axes at (3, 0) and (0, −6). The triangle is right-angled at the origin with legs 3 and 6.\nArea = ½ × 3 × 6 = 9 square units.\n(iv) Same slope 2 and y-intercept 0: y = 2x.", "1½ Table: −6, −4, 0, 4 | 1 Slope 2 and y-intercept −6 | 1½ Meets the axes at (3, 0) and (0, −6); area 9 square units | 1 y = 2x"),
    q("Two taxi companies charge as follows. City Cabs: ₹50 fixed charge plus ₹18 per km. Metro Cabs: ₹110 fixed charge plus ₹14 per km.\n(i) Write a linear expression for the fare of each company for x km.\n(ii) Find each fare for a 10 km trip.\n(iii) For what distance are the two fares equal?\n(iv) Which company is cheaper for a 25 km trip, and by how much?", "(i) City Cabs: 50 + 18x. Metro Cabs: 110 + 14x.\n(ii) City Cabs: 50 + 180 = ₹230. Metro Cabs: 110 + 140 = ₹250.\n(iii) 50 + 18x = 110 + 14x, 4x = 60, x = 15 km.\n(iv) City Cabs: 50 + 450 = ₹500. Metro Cabs: 110 + 350 = ₹460. Metro Cabs is cheaper by ₹40.", "1 Both expressions | 1 ₹230 and ₹250 | 1½ Forms the equation and gets 15 km | 1½ ₹500 and ₹460; Metro Cabs is cheaper by ₹40"),
  ],
  cases: [
    caseStudy("The savings jar", "Arun has ₹800 in his savings jar. From this month he adds ₹250 at the end of every month and takes nothing out. The amount after n months is A(n).",
      ["Write a linear expression for A(n).", "A(n) = 800 + 250n"],
      ["How much will he have after 6 months?", "A(6) = 800 + 1500 = ₹2,300"],
      ["He wants to buy a bicycle that costs ₹5,300. After how many months can he buy it?", "800 + 250n = 5300\n250n = 4500\nn = 18 months", "1 Correct equation | 1 n = 18 months"],
      ["His sister starts with nothing and adds ₹350 every month. After how many months will they have equal amounts, and how much is it?", "800 + 250n = 350n\n100n = 800, so n = 8 months.\nEach has 350 × 8 = ₹2,800.", "1 Correct equation and n = 8 | 1 ₹2,800 each"]),
    caseStudy("A rally loses members", "A walking rally starts with 120 members. Every hour, 9 members drop out. The number of members left at the end of n hours is R(n).",
      ["Write R(n) as a linear expression.", "R(n) = 120 − 9n"],
      ["Does this show linear growth or linear decay?", "Linear decay, because the number falls by the same amount (9) every hour."],
      ["After how many hours will 66 members be left?", "120 − 9n = 66\n9n = 54\nn = 6 hours", "1 Correct equation | 1 n = 6 hours"],
      ["Can there be exactly 50 members at the end of some hour? Give a reason.", "120 − 9n = 50 gives 9n = 70, so n = 70/9, which is not a whole number.\nSo there are never exactly 50 members at the end of an hour.", "1 n = 70/9 | 1 Not a whole number, so No"]),
  ],
};
