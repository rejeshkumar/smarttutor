import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 10, How Quantities Combine: Understanding Data. */
export const ch10: BankChapter = {
  match: /quantities combine|understanding data|statistic/i,
  mcq: [
    mcq("Section A has 30 students with an average of 60 marks. Section B has 20 students with an average of 70 marks. The average of all 50 students is", "64", "65", "66", "62", "(30 × 60 + 20 × 70)/50 = 3200/50 = 64."),
    mcq("The weighted mean of 80, 60 and 90 with weights 2, 3 and 5 is", "79", "76.7", "78", "81", "(160 + 180 + 450)/10 = 79."),
    mcq("200 mL of juice with 10% sugar is mixed with 300 mL of juice with 20% sugar. The concentration of sugar in the mixture is", "16%", "15%", "14%", "30%", "Sugar = 20 + 60 = 80 mL in 500 mL, which is 16%."),
    mcq("The mean of 10 numbers is 24. If each number is increased by 3, the new mean is", "27", "24", "54", "24.3", "Adding 3 to every number adds 3 to the mean."),
    mcq("A 100% stacked bar chart is used to compare", "proportions of the parts of each total", "actual totals of the groups", "changes in temperature only", "single values without parts", "Every bar has the same height (100%), so only the proportions can be compared."),
    mcq("The mean of 5 numbers is 18. When one number is removed, the mean of the rest is 16. The removed number is", "26", "2", "20", "34", "5 × 18 − 4 × 16 = 90 − 64 = 26."),
    mcq("Two equal quantities of milk with 4% and 6% fat are mixed. The fat content of the mixture is", "5%", "10%", "4.5%", "2%", "Equal quantities have equal weights, so take the ordinary mean of 4% and 6%."),
    mcq("16 varṇa means pure gold. A piece of gold of 12 varṇa has what fraction of gold?", "3/4", "12/100", "1/4", "2/3", "12/16 = 3/4."),
    mcq("The combined mean of two groups with means 40 and 50 is 48. Then", "the group with mean 50 is larger", "the group with mean 40 is larger", "the two groups are of equal size", "the groups have 40 and 50 members", "The combined mean is nearer to the mean of the larger group."),
    mcq("A family spends ₹1,800 on food out of a total of ₹7,200. In a 100% stacked bar, the part for food is", "25%", "18%", "40%", "20%", "1800/7200 = 1/4 = 25%."),
  ],
  ar: [
    ar("The average of two averages is always the average of all the data put together.", "The combined mean depends on the number of values in each group.", 3, "The average of averages works only when the groups are of equal size, so A is false."),
    ar("Adding plain water to salt water lowers its concentration of salt.", "The amount of salt stays the same while the total quantity increases.", 0, "Concentration = salt ÷ total, and only the total grows."),
  ],
  two: [
    q("A white stork flew an average of 44.5 km per day for 20 days. On the 21st day it flew 55 km. Find its average daily distance over the 21 days.", "Total = 20 × 44.5 + 55 = 890 + 55 = 945 km.\nAverage = 945/21 = 45 km.", "1 Total 945 km | 1 45 km"),
    q("A goldsmith melts together 6 units of gold of 12 varṇa and 4 units of gold of 14 varṇa. Find the purity of the mixture in varṇa.", "Purity = (6 × 12 + 4 × 14)/(6 + 4) = (72 + 56)/10 = 12.8 varṇa.", "1 Correct weighted mean expression | 1 12.8 varṇa"),
    q("600 mL of a 5% salt solution is mixed with 300 mL of an 8% sugar solution. Find the percentage of salt and of sugar in the mixture.", "Salt = 5% of 600 = 30 mL; sugar = 8% of 300 = 24 mL. Total = 900 mL.\nSalt = 30/900 = 3⅓%. Sugar = 24/900 = 2⅔%.", "1 Salt 3⅓% | 1 Sugar 2⅔%"),
    q("The mean weight of 25 students is 42 kg. A new student joins and the mean becomes 42.5 kg. Find the weight of the new student.", "Total of 25 = 1050 kg. Total of 26 = 26 × 42.5 = 1105 kg.\nNew student's weight = 55 kg.", "1 Totals 1050 kg and 1105 kg | 1 55 kg"),
    q("When would you use a stacked bar chart and when a 100% stacked bar chart? Can a stacked bar chart be drawn from a 100% stacked bar chart alone?", "A stacked bar chart is used when the total of each group also matters. A 100% stacked bar chart is used to compare proportions.\nNo, because the 100% chart does not show the actual totals.", "1 Correct use of each | 1 No, with reason"),
  ],
  three: [
    q("Kavya scored 35 out of 50 in internal tests, 48 out of 60 in the project and 78 out of 100 in the final exam. The annual percentage combines internals, project and final exam in the ratio 3 : 4 : 5. Find her annual percentage.", "Percentages: 70%, 80%, 78%.\nWeighted mean = (70 × 3 + 80 × 4 + 78 × 5)/(3 + 4 + 5)\n= (210 + 320 + 390)/12 = 920/12 = 76⅔%", "1 70%, 80%, 78% | 1 Correct weighted mean expression | 1 76⅔% (about 76.67%)"),
    q("The average weight of the male langurs in an animal home is 16.5 kg and that of the females is 13.5 kg. The average weight of all 60 langurs is 14.75 kg. Find the number of male and female langurs.", "Let there be x males and 60 − x females.\n16.5x + 13.5(60 − x) = 60 × 14.75\n3x + 810 = 885\nx = 25\n25 males and 35 females.", "1 Correct equation | 1 x = 25 | 1 25 males and 35 females"),
    q("A stall has 10 litres of spiced water with 8% spice. How much plain water must be added to bring the spice down to 5%?", "Spice = 8% of 10 = 0.8 litre, and this does not change.\nLet x litres of water be added: 0.8/(10 + x) = 5/100\n10 + x = 16, so x = 6 litres.", "1 Amount of spice 0.8 litre stays the same | 1 Correct equation | 1 6 litres"),
    q("A shop earns ₹8,000 by selling books, of which 30% is profit, and ₹2,000 by selling pens, of which 50% is profit. Find the percentage of profit on the total sales. Why is the answer not 40%?", "Profit = 30% of 8000 + 50% of 2000 = 2400 + 1000 = ₹3,400.\nTotal sales = ₹10,000, so profit = 34%.\nIt is not 40% because the two sales are not equal: books have a larger weight.", "1 Total profit ₹3,400 | 1 34% | 1 Reason: unequal weights"),
    q("Monthly spending of two families (in ₹) is given.\nFamily A: food 6000, rent 9000, others 5000.\nFamily B: food 6000, rent 4000, others 2000.\n(i) Find the percentage of spending on food for each.\n(ii) Which family spends a greater share on food, though both spend the same amount?", "(i) Family A total = 20000; food = 30%. Family B total = 12000; food = 50%.\n(ii) Family B, because its total spending is smaller.", "1 Family A 30% | 1 Family B 50% | 1 Family B with reason"),
  ],
  five: [
    q("Ten customers rated a restaurant from 1 to 5.\nFood: 5 customers gave 5, 3 gave 4 and 2 gave 3.\nService: 4 customers gave 5, 2 gave 4, 2 gave 3 and 2 gave 2.\n(i) Find the mean rating for food.\n(ii) Find the mean rating for service.\n(iii) Find the overall rating if food and service have weights 3 : 2.\n(iv) What would the overall rating be if the weights were equal?", "(i) (25 + 12 + 6)/10 = 4.3\n(ii) (20 + 8 + 6 + 4)/10 = 3.8\n(iii) (4.3 × 3 + 3.8 × 2)/5 = (12.9 + 7.6)/5 = 4.1\n(iv) (4.3 + 3.8)/2 = 4.05", "1 4.3 | 1 3.8 | 2 4.1 with the weighted mean shown | 1 4.05"),
    q("Class 9A has 40 students with a mean score of 62. Class 9B has 35 students with a mean score of 68. Class 9C has 25 students.\n(i) Find the mean score of 9A and 9B together.\n(ii) The mean score of all three classes is 65.6. Find the mean score of 9C.\n(iii) A student of 9A moves to 9C. This student's score is 62. What happens to the mean of 9A? Why?", "(i) (40 × 62 + 35 × 68)/75 = (2480 + 2380)/75 = 4860/75 = 64.8\n(ii) Total of all = 100 × 65.6 = 6560. Total of 9C = 6560 − 4860 = 1700. Mean = 1700/25 = 68\n(iii) It stays 62, because the student's score is equal to the mean: (2480 − 62)/39 = 62.", "1½ 64.8 | 2 68 | 1½ Stays 62, with reason or working"),
    q("Three cans of paint are mixed: 2 litres with 10% blue, 3 litres with 20% blue and 5 litres with 40% blue.\n(i) Find the amount of blue in each can.\n(ii) Find the percentage of blue in the mixture.\n(iii) How many litres of paint with no blue must be added to bring it down to 20%?", "(i) 0.2 litre, 0.6 litre, 2 litres\n(ii) Total blue = 2.8 litres in 10 litres = 28%\n(iii) 2.8/(10 + x) = 20/100\n10 + x = 14, so x = 4 litres", "1½ 0.2, 0.6 and 2 litres | 1½ 28% | 2 Correct equation and 4 litres"),
  ],
  cases: [
    caseStudy("Panchayat water survey", "A village has three wards. The survey notes the average water used per house each day: Ward 1 has 50 houses using 200 litres each on average, Ward 2 has 30 houses using 250 litres and Ward 3 has 20 houses using 300 litres.",
      ["What is the total water used in Ward 2 in a day?", "30 × 250 = 7500 litres"],
      ["What is the ordinary mean of the three averages?", "(200 + 250 + 300)/3 = 250 litres"],
      ["Find the true average use per house in the village.", "Total = 10000 + 7500 + 6000 = 23500 litres for 100 houses.\nAverage = 235 litres.", "1 Total 23500 litres | 1 235 litres"],
      ["10 new houses come up in Ward 3, using 300 litres each. Find the new average for the village, to the nearest litre.", "Old total = 10000 + 7500 + 6000 = 23500. New total = 23500 + 3000 = 26500 litres for 110 houses.\nAverage = 26500/110 ≈ 241 litres.", "1 New total 26500 litres for 110 houses | 1 About 241 litres"]),
    caseStudy("Reading a stacked chart", "A stacked bar chart shows how many books three students read in a year. Asha: 12 stories, 6 science, 2 history. Bilal: 8 stories, 10 science, 7 history. Charu: 5 stories, 4 science, 1 history.",
      ["Whose bar is the tallest?", "Bilal's, with 25 books in all (Asha 20, Charu 10)."],
      ["What percentage of Asha's books are stories?", "12/20 = 60%"],
      ["In a 100% stacked chart, who has the greater part for science, Bilal or Charu? Show your working.", "Bilal: 10/25 = 40%. Charu: 4/10 = 40%.\nThe parts are equal.", "1 40% for each | 1 The two parts are equal"],
      ["Charu says, “Our 100% bars for stories show that I read almost as many stories as Asha.” Asha's part is 60% and Charu's is 50%. Is Charu right? Why?", "No. The 100% chart shows only proportions. Charu read 5 stories and Asha read 12.", "1 No | 1 Percentages are of different totals (5 and 12 stories)"]),
  ],
};
