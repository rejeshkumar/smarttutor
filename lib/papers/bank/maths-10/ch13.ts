import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 13, Statistics: mean, mode and median of grouped data. */
export const ch13: BankChapter = {
  match: /statistic/i,
  stretch: { mcq: [6, 8], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The class mark of the class 15–25 is", "20", "10", "15", "40", "(15 + 25)/2 = 20."),
    mcq("If the mean of a data set is 27 and the median is 33, the mode by the empirical formula is", "45", "30", "39", "21", "Mode = 3 × median − 2 × mean = 99 − 54 = 45."),
    mcq("In the formula l + [(n/2 − cf)/f] × h for the median, cf stands for", "the cumulative frequency of the class before the median class", "the frequency of the median class", "the cumulative frequency of the median class", "the total frequency", "cf counts all the values below the lower limit of the median class."),
    mcq("The frequencies of the classes 0–10, 10–20, 20–30, 30–40 are 5, 12, 8, 3. The modal class is", "10–20", "0–10", "20–30", "30–40", "The modal class has the greatest frequency, 12."),
    mcq("The mean of the first five natural numbers is", "3", "2.5", "5", "15", "15/5 = 3."),
    mcq("The mean of 10 numbers is 20. If each number is increased by 5, the new mean is", "25", "20", "70", "22", "Adding 5 to each number adds 5 to the mean."),
    mcq("The frequencies of the classes 0–5, 5–10, 10–15, 15–20 are 4, 7, 8, 2. The median class is", "5–10", "0–5", "10–15", "15–20", "n/2 = 10.5 and the cumulative frequencies are 4, 11, 19, 21. The first one greater than 10.5 is that of 5–10."),
    mcq("If the mean of 6, 8, x, 12 and 4 is 9, then x is", "15", "9", "10", "12", "30 + x = 45 gives x = 15."),
    mcq("Which measure tells a shoe shop the size that it sells most often?", "Mode", "Mean", "Median", "Range", "The mode is the value that occurs most often."),
    mcq("In the assumed mean method, dᵢ is equal to", "xᵢ − a", "a − xᵢ", "xᵢ + a", "xᵢ/a", "dᵢ is the deviation of the class mark xᵢ from the assumed mean a."),
  ],
  ar: [
    ar("If the mode of a data set is 12 and the median is 12, its mean is also 12 by the empirical formula.", "The empirical relationship is 3 × median = mode + 2 × mean.", 0, "36 = 12 + 2 × mean gives mean = 12."),
    ar("In grouped data, the modal class is the class with the greatest frequency.", "The mode of a data set is always equal to its mean.", 2, "The assertion is the definition of the modal class. The mode and the mean are usually different, so the reason is false."),
  ],
  two: [
    q("Find the mean of this data:\nClass: 0–10, 10–20, 20–30, 30–40\nFrequency: 3, 5, 9, 3", "Class marks: 5, 15, 25, 35; Σf = 20\nΣfx = 15 + 75 + 225 + 105 = 420\nMean = 420/20 = 21", "1 Σfx = 420 | 1 21"),
    q("Find the mode of this data:\nClass: 0–20, 20–40, 40–60, 60–80\nFrequency: 6, 8, 12, 9", "Modal class 40–60\nMode = 40 + (12 − 8)/(24 − 8 − 9) × 20 = 40 + 80/7 = 51.43 (approx.)", "1 Modal class and values | 1 51.43"),
    q("The mean and mode of a data set are 28 and 16. Find its median using the empirical formula.", "3 × median = mode + 2 × mean = 16 + 56 = 72\nMedian = 24", "1 Formula with values | 1 24"),
    q("Find the median of this data:\nClass: 0–10, 10–20, 20–30, 30–40\nFrequency: 4, 6, 10, 5", "n/2 = 12.5, cumulative frequencies 4, 10, 20, 25, median class 20–30\nMedian = 20 + (12.5 − 10)/10 × 10 = 22.5", "1 Median class 20–30 | 1 22.5"),
    q("The mean of this data is 18. Find p.\nx: 10, 15, 20, 25\nf: 5, 10, p, 8", "Σf = 23 + p and Σfx = 50 + 150 + 20p + 200 = 400 + 20p\n400 + 20p = 18(23 + p), so 2p = 14 and p = 7", "1 Equation | 1 p = 7"),
  ],
  three: [
    q("The daily wages of 50 workers are given below. Find the mean daily wage by a suitable method.\nWage (₹): 500–520, 520–540, 540–560, 560–580, 580–600\nWorkers: 12, 14, 8, 6, 10", "Take a = 550. Class marks 510, 530, 550, 570, 590; d = −40, −20, 0, 20, 40\nΣfd = −480 − 280 + 0 + 120 + 400 = −240\nMean = 550 − 240/50 = ₹ 545.20", "1 Class marks and deviations | 1 Σfd = −240 | 1 ₹ 545.20"),
    q("The ages of patients admitted to a hospital in a year are given below. Find the mode.\nAge (years): 5–15, 15–25, 25–35, 35–45, 45–55, 55–65\nPatients: 6, 11, 21, 23, 14, 5", "Modal class 35–45: l = 35, f₁ = 23, f₀ = 21, f₂ = 14, h = 10\nMode = 35 + (23 − 21)/(46 − 21 − 14) × 10\n= 35 + 20/11 = 36.8 years (approx.)", "1 Modal class and values | 1 Formula with values | 1 36.8 years"),
    q("Find the median of this data:\nMarks: 0–10, 10–20, 20–30, 30–40, 40–50\nStudents: 5, 8, 20, 15, 7", "n = 55, n/2 = 27.5; cumulative frequencies 5, 13, 33, 48, 55\nMedian class 20–30: l = 20, cf = 13, f = 20\nMedian = 20 + (27.5 − 13)/20 × 10 = 27.25", "1 Cumulative frequencies | 1 Median class 20–30 | 1 27.25"),
    q("The mean of this data is 50. Find the missing frequency p.\nClass: 0–20, 20–40, 40–60, 60–80, 80–100\nFrequency: 17, 28, 32, p, 19", "Class marks 10, 30, 50, 70, 90; Σf = 96 + p\nΣfx = 170 + 840 + 1600 + 70p + 1710 = 4320 + 70p\n4320 + 70p = 50(96 + p), so 20p = 480 and p = 24", "1 Σf and Σfx | 1 Equation | 1 p = 24"),
    q("The mode of this data is 36. Find the missing frequency x.\nClass: 0–10, 10–20, 20–30, 30–40, 40–50\nFrequency: 8, 10, x, 16, 12", "The mode 36 lies in 30–40: l = 30, f₁ = 16, f₀ = x, f₂ = 12, h = 10\n36 = 30 + (16 − x)/(32 − x − 12) × 10\n6(20 − x) = 10(16 − x), so 4x = 40 and x = 10", "1 Modal class 30–40 | 1 Equation | 1 x = 10"),
  ],
  five: [
    q("The monthly consumption of electricity of 68 consumers is given below. Find the median and the mode.\nUnits: 65–85, 85–105, 105–125, 125–145, 145–165, 165–185, 185–205\nConsumers: 4, 5, 13, 20, 14, 8, 4", "Cumulative frequencies 4, 9, 22, 42, 56, 64, 68; n/2 = 34\nMedian class 125–145: median = 125 + (34 − 22)/20 × 20 = 137 units\nModal class 125–145: f₁ = 20, f₀ = 13, f₂ = 14\nMode = 125 + (20 − 13)/(40 − 13 − 14) × 20 = 125 + 140/13\n= 135.77 units (approx.)", "1 Cumulative frequencies | 1 Median class and values | 1 137 units | 1 Values for the mode | 1 135.77 units"),
    q("The median of this data is 28.5 and the total frequency is 60. Find x and y.\nClass: 0–10, 10–20, 20–30, 30–40, 40–50, 50–60\nFrequency: 5, x, 20, 15, y, 5", "45 + x + y = 60, so x + y = 15\nMedian class 20–30: l = 20, cf = 5 + x, f = 20, h = 10\n28.5 = 20 + (30 − 5 − x)/20 × 10\n17 = 25 − x, so x = 8\ny = 7", "1 x + y = 15 | 1 Median class and cf | 1 Equation | 1 x = 8 | 1 y = 7"),
    q("The lengths of 40 leaves of a plant were measured to the nearest millimetre:\nLength (mm): 118–126, 127–135, 136–144, 145–153, 154–162, 163–171, 172–180\nLeaves: 3, 5, 9, 12, 5, 4, 2\nFind the median length. How many leaves are in classes above the median class?", "Make the classes continuous: 117.5–126.5, 126.5–135.5, 135.5–144.5, 144.5–153.5, …\nCumulative frequencies 3, 8, 17, 29, 34, 38, 40; n/2 = 20\nMedian class 144.5–153.5: l = 144.5, cf = 17, f = 12, h = 9\nMedian = 144.5 + (20 − 17)/12 × 9 = 146.75 mm\nLeaves above the median class = 5 + 4 + 2 = 11", "1 Continuous classes | 1 Cumulative frequencies | 1 Median class and values | 1 146.75 mm | 1 11 leaves"),
  ],
  cases: [
    caseStudy("Screen time", "A school asked 50 students about their daily screen time in minutes.\nTime (min): 0–30, 30–60, 60–90, 90–120, 120–150\nStudents: 6, 10, 18, 12, 4",
      ["Which is the modal class?", "60–90"],
      ["How many students spend less than 90 minutes?", "6 + 10 + 18 = 34"],
      ["Find the mean screen time.", "Class marks 15, 45, 75, 105, 135\nΣfx = 90 + 450 + 1350 + 1260 + 540 = 3690\nMean = 3690/50 = 73.8 minutes", "1 Σfx = 3690 | 1 73.8 minutes"],
      ["Find the median screen time.", "n/2 = 25, median class 60–90, cf = 16, f = 18\nMedian = 60 + (25 − 16)/18 × 30 = 75 minutes", "1 Median class and values | 1 75 minutes"]),
    caseStudy("Mangoes in boxes", "A fruit seller packed mangoes in boxes that hold different numbers of mangoes.\nMangoes: 50–54, 54–58, 58–62, 62–66, 66–70\nBoxes: 15, 25, 30, 20, 10",
      ["How many boxes were packed in all?", "100"],
      ["What is the class mark of the class 58–62?", "60"],
      ["Find the mean number of mangoes in a box.", "Take a = 60: d = −8, −4, 0, 4, 8\nΣfd = −120 − 100 + 0 + 80 + 80 = −60\nMean = 60 − 60/100 = 59.4", "1 Σfd = −60 | 1 59.4"],
      ["Find the mode of the data.", "l = 58, f₁ = 30, f₀ = 25, f₂ = 20, h = 4\nMode = 58 + 5/15 × 4 = 59.33 (approx.)", "1 Correct values | 1 59.33"]),
  ],
};
