import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 13, Two Variables, One Line. */
export const ch13: BankChapter = {
  match: /two variables|linear equation/i,
  mcq: [
    mcq("Which ordered pair is a solution of 2x + 3y = 12?", "(3, 2)", "(2, 3)", "(4, 1)", "(0, 6)", "2(3) + 3(2) = 12."),
    mcq("A linear equation in two variables has", "infinitely many solutions", "only one solution", "exactly two solutions", "no solution", "Every point on its line is a solution."),
    mcq("The slope of the line 3x − 4y = 8 is", "3/4", "−3/4", "4/3", "3", "4y = 3x − 8, so y = (3/4)x − 2."),
    mcq("If (2, −1) is a solution of 5x + ky = 7, then k is", "3", "−3", "17", "7", "10 − k = 7 gives k = 3."),
    mcq("The pair x + y = 5 and 2x + 2y = 10 has", "infinitely many solutions", "no solution", "exactly one solution", "exactly two solutions", "The second equation is 2 times the first, so the lines coincide."),
    mcq("The pair x − y = 8 and 3x − 3y = 16 represents", "parallel lines", "coincident lines", "lines meeting at one point", "perpendicular lines", "1/3 = −1/−3 but 8/16 = 1/2, so the lines are parallel."),
    mcq("The line 5x − 2y = 20 meets the x-axis at", "(4, 0)", "(0, −10)", "(0, 4)", "(−4, 0)", "Put y = 0: 5x = 20, so x = 4."),
    mcq("If x + y = 14 and x − y = 4, then the value of x is", "9", "5", "10", "18", "Adding the equations: 2x = 18."),
    mcq("A notebook costs ₹t and a pen costs ₹p. The notebook costs twice as much as the pen. This is written as", "t = 2p", "p = 2t", "t + p = 2", "t = p + 2", "The cost of the notebook is 2 times the cost of the pen."),
    mcq("A ramp rises 1.5 m over a horizontal run of 6 m. Its slope is", "1/4", "4", "9", "2/5", "Slope = rise/run = 1.5/6 = 1/4."),
  ],
  ar: [
    ar("The lines 2x + 3y = 6 and 4x + 6y = 9 do not meet.", "If a₁/a₂ = b₁/b₂ ≠ c₁/c₂, the lines are parallel.", 0, "2/4 = 3/6 but 6/9 is different, so by R the lines are parallel and do not meet."),
    ar("x = 3 is the equation of a line parallel to the x-axis.", "Every point on the line x = 3 has x-coordinate 3.", 3, "All points with x = 3 make a line parallel to the y-axis, so A is false."),
  ],
  two: [
    q("Solve by elimination: 3x + 2y = 16 and 5x − 2y = 8.", "Adding: 8x = 24, so x = 3.\n3(3) + 2y = 16, so 2y = 7 and y = 7/2.", "1 x = 3 | 1 y = 7/2"),
    q("Find two solutions of 7x − 3y = 21, and the points where its graph meets the axes.", "If y = 0, x = 3; if x = 0, y = −7.\nTwo solutions are (3, 0) and (0, −7), and these are the points on the x-axis and the y-axis.", "1 (3, 0) | 1 (0, −7)"),
    q("Write 2y = 4x + 7 in the form y = mx + d. State its slope and y-intercept.", "y = 2x + 7/2.\nSlope 2, y-intercept 7/2.", "1 y = 2x + 7/2 | 1 Slope 2 and y-intercept 7/2"),
    q("Find the value of k for which the pair 2x + 3y = 5 and 4x + ky = 11 has no solution.", "For no solution, 2/4 = 3/k ≠ 5/11.\nk = 6. (5/11 ≠ 1/2, so the condition holds.)", "1 Condition 2/4 = 3/k | 1 k = 6"),
    q("Half the perimeter of a rectangular garden is 36 m. Its length is 4 m more than its width. Find its dimensions.", "l + w = 36 and l − w = 4.\nAdding: 2l = 40, so l = 20 and w = 16.\nLength 20 m, width 16 m.", "1 Correct equations | 1 20 m and 16 m"),
  ],
  three: [
    q("A bank customer withdraws ₹2,000 in ₹50 and ₹100 notes. There are 25 notes in all. How many notes of each kind are there?", "Let there be x notes of ₹50 and y notes of ₹100.\nx + y = 25 and 50x + 100y = 2000, that is x + 2y = 40.\nSubtracting: y = 15 and x = 10.\n10 notes of ₹50 and 15 notes of ₹100.", "1 Correct equations | 1 Correct method of solving | 1 10 and 15 notes"),
    q("Five years ago, Nuri was three times as old as Sonu. Ten years from now, Nuri will be twice as old as Sonu. Find their present ages.", "Let Nuri be x years and Sonu y years old.\nx − 5 = 3(y − 5), so x − 3y = −10.\nx + 10 = 2(y + 10), so x − 2y = 10.\nSubtracting: y = 20 and x = 50.\nNuri is 50 and Sonu is 20.", "1 Correct equations | 1 y = 20 | 1 x = 50"),
    q("Solve by substitution: x + 2y = 4 and 3x − y = 5. Check your answer.", "x = 4 − 2y.\n3(4 − 2y) − y = 5\n12 − 7y = 5, so y = 1 and x = 2.\nCheck: 2 + 2 = 4 and 6 − 1 = 5.", "1 Correct substitution | 1 x = 2, y = 1 | 1 Check in both equations"),
    q("The sum of the digits of a two-digit number is 9. Nine times this number is twice the number obtained by reversing its digits. Find the number.", "Let the tens digit be x and the ones digit y.\nx + y = 9\n9(10x + y) = 2(10y + x)\n88x = 11y, so y = 8x.\n9x = 9, so x = 1 and y = 8.\nThe number is 18.", "1 Correct equations | 1 y = 8x | 1 18"),
    q("Using the ratios of coefficients, say whether each pair of lines intersects, is parallel or is coincident:\n(i) 5x − 4y + 8 = 0 and 7x + 6y − 9 = 0\n(ii) 9x + 3y + 12 = 0 and 18x + 6y + 24 = 0\n(iii) 6x − 3y + 10 = 0 and 2x − y + 9 = 0", "(i) 5/7 ≠ −4/6, so they intersect at one point.\n(ii) 9/18 = 3/6 = 12/24, so they are coincident.\n(iii) 6/2 = −3/−1 = 3 but 10/9 ≠ 3, so they are parallel.", "1 (i) Intersect | 1 (ii) Coincident | 1 (iii) Parallel"),
  ],
  five: [
    q("Solve the pair 2x + y = 6 and 2x − y = 2 graphically.\n(i) Write three solutions of each equation.\n(ii) Describe or draw the two lines and give the point where they meet.\n(iii) Find the area of the triangle formed by the two lines and the x-axis.", "(i) 2x + y = 6: (0, 6), (2, 2), (3, 0). 2x − y = 2: (0, −2), (1, 0), (2, 2).\n(ii) The lines meet at (2, 2), so x = 2, y = 2.\n(iii) They meet the x-axis at (3, 0) and (1, 0). Base = 2 units, height = 2 units.\nArea = ½ × 2 × 2 = 2 square units.", "1 Three solutions of the first equation | 1 Three solutions of the second equation | 1½ Lines drawn (or described) and meeting at (2, 2) | 1½ Base 2, height 2, area 2 square units"),
    q("Taxi charges in a city are a fixed charge plus a charge for each kilometre. A 10 km journey costs ₹155 and a 15 km journey costs ₹220.\n(i) Form a pair of linear equations.\n(ii) Find the fixed charge and the charge per km.\n(iii) Find the cost of a 25 km journey.\n(iv) How far can a person travel for ₹285?", "(i) x + 10y = 155 and x + 15y = 220, where ₹x is the fixed charge and ₹y is the charge per km.\n(ii) 5y = 65, so y = 13 and x = 25. Fixed charge ₹25, ₹13 per km.\n(iii) 25 + 25 × 13 = ₹350\n(iv) 25 + 13d = 285, 13d = 260, d = 20 km", "1 Both equations | 2 y = 13 and x = 25 | 1 ₹350 | 1 20 km"),
    q("A coach buys 7 bats and 6 balls for ₹8,700. Later the coach buys 3 bats and 5 balls for ₹4,700 at the same prices.\n(i) Form a pair of linear equations.\n(ii) Find the cost of each bat and each ball.\n(iii) The coach has ₹6,000 left and buys 4 bats. How many balls can be bought with the rest?", "(i) 7x + 6y = 8700 and 3x + 5y = 4700, where a bat costs ₹x and a ball ₹y.\n(ii) Multiply the first by 5 and the second by 6: 35x + 30y = 43500 and 18x + 30y = 28200.\nSubtracting: 17x = 15300, so x = 900.\n5y = 4700 − 2700 = 2000, so y = 400.\nBat ₹900, ball ₹400.\n(iii) 6000 − 3600 = ₹2,400, and 2400/400 = 6 balls.", "1 Both equations | 1½ x = 900 by a correct method | 1 y = 400 | 1½ ₹2,400 left, 6 balls"),
  ],
  cases: [
    caseStudy("Tickets at the sports meet", "Tickets for a sports meet cost ₹150 for an adult and ₹100 for a child. 200 people came and ₹25,000 was collected. Let x be the number of adults and y the number of children.",
      ["Write an equation for the number of people.", "x + y = 200"],
      ["Write an equation for the money collected.", "150x + 100y = 25000 (or 3x + 2y = 500)"],
      ["Find the number of adults and children.", "3x + 2y = 500 and 2x + 2y = 400.\nSubtracting: x = 100, y = 100.\n100 adults and 100 children.", "1 Correct method | 1 100 adults and 100 children"],
      ["Next year 200 people come again but ₹27,000 is collected at the same prices. How many adults come?", "x + y = 200 and 3x + 2y = 540.\nx = 540 − 400 = 140 adults.", "1 Correct equations | 1 140 adults"]),
    caseStudy("A ramp for everyone", "A school is building a wheelchair ramp beside its stairs. The rule says that the ramp may rise 1 cm for every 12 cm of horizontal length. Its side view is a line through the origin, with x cm along the ground and y cm the height.",
      ["What is the slope of the ramp?", "1/12"],
      ["Write the equation of the line.", "y = x/12 (or x − 12y = 0)"],
      ["The stairs are 45 cm high. How long must the ramp be along the ground, in metres?", "45 = x/12, so x = 540 cm = 5.4 m.", "1 Correct substitution | 1 5.4 m"],
      ["Another ramp has a height of 30 cm over a horizontal length of 3 m. Does it follow the rule? Give a reason.", "Slope = 30/300 = 1/10, which is greater than 1/12.\nIt is steeper than allowed, so it does not follow the rule.", "1 Slope 1/10 | 1 No, because 1/10 > 1/12"]),
  ],
};
