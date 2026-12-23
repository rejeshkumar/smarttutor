import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 11, Areas Related to Circles. */
export const ch11: BankChapter = {
  match: /area.*circle/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("The area of a sector of angle 90° of a circle of radius 14 cm is (π = 22/7)", "154 cm²", "616 cm²", "308 cm²", "22 cm²", "¼ × 22/7 × 14² = 154 cm²."),
    mcq("The length of an arc of angle 60° in a circle of radius 21 cm is (π = 22/7)", "22 cm", "44 cm", "231 cm", "11 cm", "60/360 × 2 × 22/7 × 21 = 22 cm."),
    mcq("The area of a sector of angle θ (in degrees) of a circle of radius r is", "(θ/360) × πr²", "(θ/360) × 2πr", "(θ/180) × πr²", "(θ/720) × πr²", "The sector is θ/360 of the whole circle."),
    mcq("The minute hand of a clock is 7 cm long. The area it sweeps in 30 minutes is (π = 22/7)", "77 cm²", "154 cm²", "22 cm²", "38.5 cm²", "It sweeps 180°, half of 22/7 × 49 = 154 cm²."),
    mcq("The area of a sector is 1/6 of the area of the circle. The angle of the sector is", "60°", "30°", "45°", "90°", "360° ÷ 6 = 60°."),
    mcq("The perimeter of a quadrant of a circle of radius 7 cm is (π = 22/7)", "25 cm", "11 cm", "18 cm", "36 cm", "Arc 11 cm + two radii 14 cm = 25 cm."),
    mcq("If the area of a sector of radius 6 cm is 6π cm², its angle is", "60°", "30°", "90°", "120°", "θ/360 × 36π = 6π gives θ = 60°."),
    mcq("The area of a sector whose arc is 11 cm long and whose radius is 8 cm is", "44 cm²", "88 cm²", "22 cm²", "19 cm²", "Area = ½ × arc × radius = ½ × 11 × 8 = 44 cm²."),
    mcq("The part of a circle between a chord and its arc is called a", "segment", "sector", "quadrant", "semicircle", "A segment lies between a chord and an arc. A sector lies between two radii and an arc."),
    mcq("A chord subtends 90° at the centre of a circle of radius 10 cm. The area of the minor segment is (π = 3.14)", "28.5 cm²", "78.5 cm²", "50 cm²", "21.5 cm²", "Sector 78.5 − triangle ½ × 10 × 10 = 28.5 cm²."),
  ],
  ar: [
    ar("If the angle of a sector is doubled and its radius stays the same, its area is doubled.", "The area of a sector of fixed radius is proportional to its angle.", 0, "Area = θ/360 × πr², so with r fixed the area changes in the same ratio as θ."),
    ar("The length of an arc of angle 90° in a circle of radius 7 cm is 11 cm. (π = 22/7)", "The length of an arc of angle θ (in degrees) is (θ/360) × πr².", 2, "¼ × 2 × 22/7 × 7 = 11 cm. The formula in the reason gives the area of a sector, so the reason is false."),
  ],
  two: [
    q("Find the area of a sector of a circle of radius 6 cm if its angle is 60°. (π = 22/7)", "60/360 × 22/7 × 36\n= 132/7 cm² (about 18.86 cm²)", "1 Formula with values | 1 132/7 cm²"),
    q("Find the area of a quadrant of a circle whose circumference is 22 cm. (π = 22/7)", "2πr = 22, so r = 7/2 cm\nArea = ¼ × 22/7 × 49/4 = 77/8 cm²", "1 r = 7/2 cm | 1 77/8 cm²"),
    q("The minute hand of a clock is 14 cm long. Find the area it sweeps in 5 minutes. (π = 22/7)", "Angle in 5 minutes = 30°\nArea = 30/360 × 22/7 × 196 = 154/3 cm²", "1 30° | 1 154/3 cm²"),
    q("An umbrella has 8 ribs that are equally spaced. Taking it as a flat circle of radius 45 cm, find the area between two ribs next to each other. (π = 22/7)", "Angle = 360°/8 = 45°\nArea = 1/8 × 22/7 × 2025 = 22275/28 cm²", "1 45° | 1 22275/28 cm²"),
    q("The perimeter of a sector of a circle of radius 5.6 cm is 27.2 cm. Find the area of the sector.", "Arc = 27.2 − 11.2 = 16 cm\nArea = ½ × 16 × 5.6 = 44.8 cm²", "1 Arc 16 cm | 1 44.8 cm²"),
  ],
  three: [
    q("In a circle of radius 21 cm an arc subtends 60° at the centre. Find (i) the length of the arc, (ii) the area of the sector, (iii) the perimeter of the sector. (π = 22/7)", "(i) 60/360 × 2 × 22/7 × 21 = 22 cm\n(ii) 60/360 × 22/7 × 441 = 231 cm²\n(iii) 22 + 42 = 64 cm", "1 22 cm | 1 231 cm² | 1 64 cm"),
    q("A horse is tied to a corner of a square grass field of side 15 m by a 5 m long rope. Find (i) the area it can graze, (ii) the increase in this area if the rope were 10 m long. (π = 3.14)", "(i) ¼ × 3.14 × 25 = 19.625 m²\n(ii) ¼ × 3.14 × 100 = 78.5 m²\nIncrease = 58.875 m²", "1 19.625 m² | 1 78.5 m² | 1 58.875 m²"),
    q("A car has two wipers that do not overlap. Each has a blade 25 cm long sweeping through an angle of 115°. Find the total area cleaned at each sweep. (π = 22/7)", "Area = 2 × 115/360 × 22/7 × 625\n= 158125/126 cm²\nThis is about 1254.96 cm².", "1 Formula for one wiper | 1 Doubles it | 1 158125/126 cm²"),
    q("A chord of a circle of radius 14 cm subtends 60° at the centre. Find the area of the minor segment. (π = 22/7, √3 = 1.73)", "Sector = 60/360 × 22/7 × 196 = 102.67 cm²\nTriangle (equilateral) = (√3/4) × 196 = 49 × 1.73 = 84.77 cm²\nSegment = 17.9 cm² (approx.)", "1 Sector 102.67 cm² | 1 Triangle 84.77 cm² | 1 17.9 cm²"),
    q("A chord of a circle of radius 12 cm subtends 120° at the centre. Find the area of the minor segment. (π = 3.14, √3 = 1.73)", "Sector = 120/360 × 3.14 × 144 = 150.72 cm²\nTriangle = ½ × 12 × 12 × sin 60° = 36√3 = 62.28 cm² (its height is 6 cm and its base 12√3 cm)\nSegment = 88.44 cm²", "1 Sector 150.72 cm² | 1 Triangle 62.28 cm² | 1 88.44 cm²"),
  ],
  five: [
    q("A chord of a circle of radius 10 cm subtends a right angle at the centre. Find the area of (i) the minor sector, (ii) the minor segment, (iii) the major sector, (iv) the major segment. (π = 3.14)", "Circle = 3.14 × 100 = 314 cm²\n(i) ¼ × 314 = 78.5 cm²\n(ii) Triangle = ½ × 10 × 10 = 50 cm²; segment = 28.5 cm²\n(iii) 314 − 78.5 = 235.5 cm²\n(iv) 314 − 28.5 = 285.5 cm²", "1 78.5 cm² | 1 Triangle 50 cm² | 1 28.5 cm² | 1 235.5 cm² | 1 285.5 cm²"),
    q("A brooch is made with silver wire in the form of a circle of diameter 35 mm. The wire is also used for 5 diameters which divide the circle into 10 equal sectors. Find (i) the total length of wire needed, (ii) the area of each sector, (iii) the cost of the wire at ₹ 2 per mm. (π = 22/7)", "(i) Circumference = 22/7 × 35 = 110 mm\n5 diameters = 175 mm; total = 285 mm\n(ii) Area = 1/10 × 22/7 × (35/2)² = 385/4 mm² (96.25 mm²)\n(iii) Cost = 285 × 2 = ₹ 570", "1 110 mm | 1 285 mm | 2 385/4 mm² | 1 ₹ 570"),
    q("A round table cover has six equal designs. Each design is the segment between the circle and a side of the regular hexagon drawn inside it. If the radius of the cover is 28 cm, find the area of one design, the total area of the designs and the cost of making them at ₹ 0.35 per cm². (√3 = 1.7, π = 22/7)", "Each side subtends 60° at the centre.\nSector = 60/360 × 22/7 × 784 = 410.67 cm²\nTriangle = (√3/4) × 784 = 196 × 1.7 = 333.2 cm²\nOne design = 77.47 cm² (approx.)\nSix designs = 464.8 cm²\nCost = 464.8 × 0.35 = ₹ 162.68", "1 Sector 410.67 cm² | 1 Triangle 333.2 cm² | 1 77.47 cm² | 1 464.8 cm² | 1 ₹ 162.68"),
  ],
  cases: [
    caseStudy("The pizza", "A pizza of radius 21 cm is cut into 6 equal slices, each in the shape of a sector. (Use π = 22/7)",
      ["What is the angle of each slice at the centre?", "60°"],
      ["Find the length of the curved edge of one slice.", "60/360 × 2 × 22/7 × 21 = 22 cm"],
      ["Find the area of one slice.", "1/6 × 22/7 × 441\n= 231 cm²", "1 Formula with values | 1 231 cm²"],
      ["Two slices next to each other are eaten. Find the area and the total angle of the pizza that is left.", "Area left = 4 × 231 = 924 cm²\nAngle = 4 × 60° = 240°", "1 924 cm² | 1 240°"]),
    caseStudy("The garden sprinkler", "A sprinkler stands at a corner of a rectangular lawn 20 m long and 15 m wide. It throws water up to 14 m and turns through the 90° angle at the corner. (Use π = 22/7)",
      ["What is the shape of the part that gets water called?", "A sector (a quadrant of a circle)"],
      ["What is the area of the lawn?", "300 m²"],
      ["Find the area of the lawn that gets water.", "¼ × 22/7 × 196\n= 154 m²", "1 Formula with values | 1 154 m²"],
      ["Another sprinkler throws water only up to 7 m and turns through 180°. How much less area does it cover than 154 m²?", "½ × 22/7 × 49 = 77 m²\n154 − 77 = 77 m² less", "1 77 m² covered | 1 77 m² less"]),
  ],
};
