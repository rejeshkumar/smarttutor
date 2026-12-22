import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 6, Measuring Space: Perimeter and Area. */
export const ch06: BankChapter = {
  match: /perimeter|heron|measuring space/i,
  mcq: [
    mcq("The perimeter of a circle is 44 cm. Its radius is (π = 22/7)", "7 cm", "14 cm", "22 cm", "3.5 cm", "2πr = 44 gives r = 44 × 7/44 = 7 cm."),
    mcq("The length of an arc of a circle of radius 21 cm that subtends 60° at the centre is (π = 22/7)", "22 cm", "44 cm", "11 cm", "231 cm", "(60/360) × 2 × (22/7) × 21 = 22 cm."),
    mcq("The sides of a triangle are 13 cm, 14 cm and 15 cm. Its semi-perimeter is", "21 cm", "42 cm", "14 cm", "20 cm", "s = (13 + 14 + 15)/2 = 21 cm."),
    mcq("The area of an equilateral triangle of side 4 cm is", "4√3 cm²", "16√3 cm²", "8√3 cm²", "2√3 cm²", "(√3/4) × 4² = 4√3 cm²."),
    mcq("The ratio of the perimeters of two circles is 5 : 4. The ratio of their areas is", "25 : 16", "5 : 4", "10 : 8", "√5 : 2", "The radii are in the ratio 5 : 4, and areas are in the ratio of the squares of the radii."),
    mcq("The area of a sector of angle 90° of a circle of radius 14 cm is (π = 22/7)", "154 cm²", "616 cm²", "22 cm²", "308 cm²", "(90/360) × (22/7) × 14² = 154 cm²."),
    mcq("AD is a median of △ABC and the area of △ABC is 36 cm². The area of △ABD is", "18 cm²", "36 cm²", "12 cm²", "9 cm²", "A median divides a triangle into two triangles of equal area."),
    mcq("The diagonals of a rhombus are 16 cm and 12 cm. Its area is", "96 cm²", "192 cm²", "48 cm²", "56 cm²", "Area = ½ × 16 × 12 = 96 cm²."),
    mcq("A wheel has a diameter of 56 cm. The distance it covers in one full turn is (π = 22/7)", "176 cm", "88 cm", "352 cm", "2464 cm", "One turn covers the circumference: (22/7) × 56 = 176 cm."),
    mcq("The parallel sides of a trapezium are 10 cm and 14 cm and its height is 5 cm. Its area is", "60 cm²", "120 cm²", "70 cm²", "50 cm²", "Area = ½ × (10 + 14) × 5 = 60 cm²."),
  ],
  ar: [
    ar("If the radius of a circle is doubled, its area becomes 4 times.", "The area of a circle of radius r is πr².", 0, "π(2r)² = 4πr², which follows from the formula in R."),
    ar("Two parallelograms on the same base and between the same parallel lines have equal perimeters.", "The area of a parallelogram is base × height.", 3, "They have equal areas, not always equal perimeters, so A is false. R is true."),
  ],
  two: [
    q("Find the perimeter of a sector of a circle of radius 14 cm and angle 75°. (π = 22/7)", "Arc = (75/360) × 2 × (22/7) × 14 = 55/3 = 18⅓ cm.\nPerimeter = 18⅓ + 14 + 14 = 46⅓ cm (about 46.33 cm).", "1 Arc = 55/3 cm | 1 Adds two radii to get 46⅓ cm"),
    q("The area of a right-angled triangle is 54 cm² and one of the sides containing the right angle is 12 cm. Find its perimeter.", "½ × 12 × b = 54, so b = 9 cm.\nHypotenuse = √(144 + 81) = 15 cm.\nPerimeter = 12 + 9 + 15 = 36 cm.", "½ Other side 9 cm | 1 Hypotenuse 15 cm | ½ Perimeter 36 cm"),
    q("The minute hand of a clock is 7 cm long. Find the area it sweeps in 10 minutes. (π = 22/7)", "In 10 minutes it turns 60°.\nArea = (60/360) × (22/7) × 49 = 154/6 = 25⅔ cm² (about 25.67 cm²).", "½ Angle 60° | 1 Correct substitution | ½ 25⅔ cm²"),
    q("The area of a rhombus is 128 cm² and one diagonal is twice the other. Find the diagonals.", "Let the diagonals be d and 2d.\n½ × d × 2d = 128, so d² = 128 and d = 8√2.\nThe diagonals are 8√2 cm and 16√2 cm.", "1 d² = 128 | 1 8√2 cm and 16√2 cm"),
    q("A bicycle wheel has a diameter of 70 cm. How many turns does it make to cover 1.1 km? (π = 22/7)", "Circumference = (22/7) × 70 = 220 cm.\n1.1 km = 110000 cm.\nTurns = 110000/220 = 500.", "1 Circumference 220 cm | 1 500 turns with units changed correctly"),
  ],
  three: [
    q("The sides of a triangular plot are in the ratio 3 : 5 : 7 and its perimeter is 300 m. Find its area. (Leave your answer in terms of √3.)", "Sides: 60 m, 100 m, 140 m. s = 150 m.\ns − a = 90, s − b = 50, s − c = 10.\nArea = √(150 × 90 × 50 × 10) = √6750000 = 1500√3 m².", "1 Sides 60 m, 100 m, 140 m and s = 150 m | 1 Correct substitution in Heron's formula | 1 1500√3 m²"),
    q("Prove that a median of a triangle divides it into two triangles of equal area.", "Let AD be a median of △ABC, so BD = DC. Draw AL perpendicular to BC.\nArea of △ABD = ½ × BD × AL\nArea of △ACD = ½ × DC × AL\nAs BD = DC, the two areas are equal.", "1 Draws AL ⟂ BC, with BD = DC | 1 Both areas with the same height AL | 1 Conclusion"),
    q("The parallel sides of a trapezium are 40 cm and 20 cm. Its non-parallel sides are 26 cm each. Find its area.", "Drop perpendiculars from the ends of the shorter side to the longer side. The two extra parts are (40 − 20)/2 = 10 cm each.\nHeight = √(26² − 10²) = √576 = 24 cm.\nArea = ½ × (40 + 20) × 24 = 720 cm².", "1 Extra part 10 cm on each side | 1 Height 24 cm | 1 Area 720 cm²"),
    q("Two sides of a triangle are 8 cm and 11 cm, and its perimeter is 32 cm. Find its area.", "Third side = 32 − 19 = 13 cm. s = 16 cm.\nArea = √(16 × 8 × 5 × 3) = √1920 = 8√30 cm² (about 43.8 cm²).", "1 Third side 13 cm and s = 16 cm | 1 √(16 × 8 × 5 × 3) | 1 8√30 cm²"),
    q("P is any point on the median AD of △ABC. Show that the areas of △ABP and △ACP are equal.", "AD is a median of △ABC, so area(ABD) = area(ACD) … (1)\nPD is a median of △PBC (D is the midpoint of BC), so area(PBD) = area(PCD) … (2)\nSubtracting (2) from (1): area(ABP) = area(ACP).", "1 area(ABD) = area(ACD) with reason | 1 area(PBD) = area(PCD) with reason | 1 Subtracts to get the result"),
  ],
  five: [
    q("A chord of a circle of radius 14 cm subtends an angle of 90° at the centre. Find:\n(i) the area of the minor sector,\n(ii) the area of the triangle formed by the chord and the two radii,\n(iii) the area of the minor segment,\n(iv) the area of the major segment. (π = 22/7)", "(i) (90/360) × (22/7) × 196 = 154 cm²\n(ii) ½ × 14 × 14 = 98 cm²\n(iii) 154 − 98 = 56 cm²\n(iv) Area of circle = 616 cm². Major segment = 616 − 56 = 560 cm²", "1½ 154 cm² | 1 98 cm² | 1 56 cm² | 1½ Circle 616 cm² and major segment 560 cm²"),
    q("The sides of a triangular field are 13 m, 14 m and 15 m.\n(i) Find its area using Heron's formula.\n(ii) Find the height to the side of length 14 m.\n(iii) Find the cost of planting grass at ₹25 per m².\n(iv) Find the length of fence needed if a 3 m wide gate is left open.", "(i) s = 21 m. Area = √(21 × 8 × 7 × 6) = √7056 = 84 m²\n(ii) ½ × 14 × h = 84, so h = 12 m\n(iii) 84 × 25 = ₹2,100\n(iv) 42 − 3 = 39 m", "2 s = 21 m and area 84 m² by Heron's formula | 1 Height 12 m | 1 ₹2,100 | 1 39 m"),
    q("A park is a rectangle 60 m long and 42 m wide with a semicircular lawn joined outside each of its 42 m sides.\n(i) Find the perimeter of the whole park.\n(ii) Find its total area. (π = 22/7)", "The two semicircles have radius 21 m and together make one full circle.\n(i) Perimeter = 60 + 60 + 2 × (22/7) × 21 = 120 + 132 = 252 m\n(ii) Area = 60 × 42 + (22/7) × 21² = 2520 + 1386 = 3906 m²", "1 Radius 21 m, two semicircles make one circle | 1 Curved part 132 m | 1 Perimeter 252 m | 1 Rectangle 2520 m² and circle 1386 m² | 1 Total 3906 m²"),
  ],
  cases: [
    caseStudy("Wipers of a bus", "A bus has two wipers that do not overlap. Each wiper has a blade 42 cm long and sweeps through an angle of 120°. (Use π = 22/7.)",
      ["What fraction of a full circle does each wiper sweep?", "120/360 = 1/3"],
      ["How long is the arc drawn by the tip of one blade?", "(1/3) × 2 × (22/7) × 42 = 88 cm"],
      ["Find the total area cleaned by both wipers in one sweep.", "One wiper: (1/3) × (22/7) × 42² = 1848 cm²\nBoth: 3696 cm²", "1 1848 cm² for one wiper | 1 3696 cm² for both"],
      ["A new blade is 21 cm long and sweeps the same angle. Compare the area it cleans with the area cleaned by one 42 cm blade.", "Area = (1/3) × (22/7) × 21² = 462 cm².\nThe 42 cm blade cleans 1848 cm², so the new blade cleans 462/1848 = 1/4 of that area.", "1 462 cm² (or uses the ratio of squares of radii) | 1 One fourth"]),
    caseStudy("A kite for the festival", "Farhan makes a kite ABCD in which AB = AD = 15 cm and CB = CD = 20 cm. The stick BD is 24 cm long and the stick AC crosses it at right angles at its midpoint M.",
      ["What is the length of BM?", "BM = 24/2 = 12 cm"],
      ["Find AM.", "AM = √(15² − 12²) = √81 = 9 cm"],
      ["Find the length of AC and the area of paper used for the kite.", "CM = √(20² − 12²) = 16 cm, so AC = 9 + 16 = 25 cm.\nArea = ½ × 25 × 24 = 300 cm².", "1 AC = 25 cm | 1 Area 300 cm²"],
      ["Farhan pastes a ribbon all along the edge of the kite. The ribbon costs ₹2 for every 10 cm. Find its length and cost.", "Length = 2(15 + 20) = 70 cm.\nCost = 7 × 2 = ₹14.", "1 70 cm | 1 ₹14"]),
  ],
};
