import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 14, Math of Space: Surface Area and Volume. */
export const ch14: BankChapter = {
  match: /surface area|volume/i,
  mcq: [
    mcq("The volume of a cube is 64 cm³. Its total surface area is", "96 cm²", "64 cm²", "16 cm²", "384 cm²", "Edge = 4 cm and surface area = 6 × 16 = 96 cm²."),
    mcq("The curved surface area of a cylinder of radius 7 cm and height 10 cm is (π = 22/7)", "440 cm²", "1540 cm²", "220 cm²", "748 cm²", "2πrh = 2 × (22/7) × 7 × 10 = 440 cm²."),
    mcq("A cone has a base radius of 6 cm and a height of 8 cm. Its slant height is", "10 cm", "14 cm", "2√7 cm", "48 cm", "l = √(6² + 8²) = 10 cm."),
    mcq("The volume of a sphere of radius 3 cm is", "36π cm³", "27π cm³", "9π cm³", "12π cm³", "(4/3)π × 27 = 36π cm³."),
    mcq("The total surface area of a solid hemisphere of radius r is", "3πr²", "2πr²", "4πr²", "πr²", "Curved surface 2πr² plus the flat face πr²."),
    mcq("A cone and a cylinder have the same radius and the same height. The ratio of the volume of the cone to that of the cylinder is", "1 : 3", "3 : 1", "1 : 2", "2 : 3", "Volume of cone = (1/3)πr²h."),
    mcq("If the radius of a sphere is doubled, its volume becomes", "8 times", "2 times", "4 times", "6 times", "Volume depends on r³, and 2³ = 8."),
    mcq("The number of cubes of side 20 cm that can be packed in a cubical box of side 2 m is", "1000", "100", "10", "8000", "200 ÷ 20 = 10 along each edge, so 10³ = 1000."),
    mcq("A pyramid has a square base of side 6 m and a height of 5 m. Its volume is", "60 m³", "180 m³", "90 m³", "30 m³", "(1/3) × 36 × 5 = 60 m³."),
    mcq("The areas of three faces of a cuboid that meet at a corner are 6 cm², 15 cm² and 10 cm². Its volume is", "30 cm³", "900 cm³", "31 cm³", "62 cm³", "(lwh)² = 6 × 15 × 10 = 900, so the volume is 30 cm³."),
  ],
  ar: [
    ar("When a solid metal sphere is melted and made into a cone without loss, its volume does not change.", "The surface area of a solid stays the same when it is melted and recast.", 2, "The amount of metal is the same, so the volume is the same. The surface area usually changes, so R is false."),
    ar("The surface area of a sphere of radius 5 cm is 4 times the area of a circle of radius 5 cm.", "The surface area of a sphere of radius r is 4πr².", 0, "The area of the circle is πr², so 4πr² is exactly 4 times it."),
  ],
  two: [
    q("Two cubes, each of volume 125 cm³, are joined end to end. Find the surface area of the resulting cuboid.", "Edge = 5 cm. The cuboid is 10 cm × 5 cm × 5 cm.\nSurface area = 2(50 + 25 + 50) = 250 cm².", "1 Dimensions 10, 5, 5 cm | 1 250 cm²"),
    q("The curved surface area of a cone is 308 cm² and its slant height is 14 cm. Find the radius of its base. (π = 22/7)", "πrl = 308\n(22/7) × r × 14 = 308\n44r = 308, so r = 7 cm.", "1 Correct substitution | 1 7 cm"),
    q("The radii of two cylinders are in the ratio 2 : 3 and their heights are in the ratio 3 : 2. Find the ratio of their volumes.", "Ratio = (2² × 3) : (3² × 2) = 12 : 18 = 2 : 3.", "1 Correct expression | 1 2 : 3"),
    q("Find the surface area of a ball of radius 10.5 cm. (π = 22/7)", "4πr² = 4 × (22/7) × 10.5 × 10.5 = 1386 cm².", "1 Correct formula and substitution | 1 1386 cm²"),
    q("How many litres of milk can a hemispherical bowl of diameter 21 cm hold? (π = 22/7)", "r = 10.5 cm.\nVolume = (2/3) × (22/7) × 10.5³ = 2425.5 cm³ = 2.4255 litres.", "1 Volume 2425.5 cm³ | 1 About 2.43 litres"),
  ],
  three: [
    q("The height of a cone is 16 cm and its base radius is 12 cm. Find its curved surface area and total surface area in terms of π.", "l = √(16² + 12²) = 20 cm.\nCurved surface = π × 12 × 20 = 240π cm².\nTotal = 240π + 144π = 384π cm².", "1 l = 20 cm | 1 240π cm² | 1 384π cm²"),
    q("Metal spheres of radius 2 cm are packed in a box 16 cm × 8 cm × 8 cm. When 16 spheres are packed, the rest of the box is filled with liquid. Find the volume of the liquid. (π = 3.14, nearest cm³)", "Box = 1024 cm³.\n16 spheres = 16 × (4/3) × 3.14 × 8 = 535.89 cm³ (approximately).\nLiquid = 1024 − 535.89 ≈ 488 cm³.", "1 Box 1024 cm³ | 1 Spheres about 535.9 cm³ | 1 About 488 cm³"),
    q("A right triangle with sides 6 cm, 8 cm and 10 cm is turned through 360° about its 8 cm side. Name the solid formed and find its volume and curved surface area in terms of π.", "The solid is a cone with r = 6 cm, h = 8 cm and l = 10 cm.\nVolume = (1/3)π × 36 × 8 = 96π cm³.\nCurved surface = π × 6 × 10 = 60π cm².", "1 Cone with r = 6, h = 8, l = 10 | 1 96π cm³ | 1 60π cm²"),
    q("A cylindrical glass has a diameter of 7 cm and is filled with milk to a height of 12 cm. How many litres of milk are needed for 1600 such glasses? (π = 22/7)", "Volume of one glass = (22/7) × 3.5² × 12 = 462 cm³.\nFor 1600 glasses: 739200 cm³ = 739.2 litres.", "1 462 cm³ | 1 739200 cm³ | 1 739.2 litres"),
    q("A cube of side 12 cm is melted and recast into solid cylinders of radius 2 cm and height 7 cm. How many complete cylinders can be made? (π = 22/7)", "Volume of cube = 1728 cm³.\nVolume of one cylinder = (22/7) × 4 × 7 = 88 cm³.\n1728/88 = 19.6…, so 19 complete cylinders.", "1 1728 cm³ | 1 88 cm³ | 1 19 cylinders"),
  ],
  five: [
    q("A conical tent has a base radius of 7 m and a height of 24 m.\n(i) Find its slant height.\n(ii) Find the area of canvas needed for the curved surface.\n(iii) Find the length of canvas needed if it is 5 m wide.\n(iv) Find the volume of air in the tent. (π = 22/7)", "(i) l = √(49 + 576) = 25 m\n(ii) (22/7) × 7 × 25 = 550 m²\n(iii) 550/5 = 110 m\n(iv) (1/3) × (22/7) × 49 × 24 = 1232 m³", "1 25 m | 1½ 550 m² | 1 110 m | 1½ 1232 m³"),
    q("(i) Show that the volume of a sphere is 2/3 of the volume of the smallest cylinder that encloses it.\n(ii) Compare the surface area of the sphere with the curved surface area of this cylinder.\n(iii) A ball of radius 6 cm is packed in such a cylinder. Find the volume of the empty space in terms of π.", "(i) The cylinder has radius r and height 2r. Its volume = πr² × 2r = 2πr³.\n(4/3)πr³ ÷ 2πr³ = 2/3.\n(ii) Sphere: 4πr². Cylinder: 2πr × 2r = 4πr². They are equal.\n(iii) Empty space = 2πr³ − (4/3)πr³ = (2/3)πr³ = (2/3)π × 216 = 144π cm³.", "1 Height of cylinder 2r | 1 Ratio 2/3 | 1½ Both areas 4πr², equal | 1½ 144π cm³"),
    q("A cube of side 5 cm is painted on all its faces and then cut into 1 cm cubes.\n(i) How many small cubes are there?\n(ii) How many have exactly three faces painted?\n(iii) How many have exactly two faces painted?\n(iv) How many have exactly one face painted?\n(v) How many have no face painted? Check your total.", "(i) 125\n(ii) 8 (at the corners)\n(iii) 12 edges × 3 = 36\n(iv) 6 faces × 9 = 54\n(v) 3 × 3 × 3 = 27\nCheck: 8 + 36 + 54 + 27 = 125", "½ 125 | 1 8 | 1 36 | 1 54 | 1½ 27 with the check"),
  ],
  cases: [
    caseStudy("The village water tank", "A village has a cylindrical water tank of radius 3.5 m and height 6 m, open at the top. (Use π = 22/7; 1 m³ = 1000 litres.)",
      ["What is the area of the base of the tank?", "(22/7) × 3.5² = 38.5 m²"],
      ["What is the volume of the tank?", "38.5 × 6 = 231 m³"],
      ["The inside curved surface and the base are to be painted at ₹40 per m². Find the cost.", "Curved surface = 2 × (22/7) × 3.5 × 6 = 132 m².\nWith the base (38.5 m²): 170.5 m².\nCost = ₹6,820.", "1 170.5 m² | 1 ₹6,820"],
      ["The village uses 33,000 litres a day. For how many days does a full tank last?", "Volume = (22/7) × 3.5² × 6 = 231 m³ = 231000 litres.\n231000/33000 = 7 days.", "1 231000 litres | 1 7 days"]),
    caseStudy("Ice cream at the fair", "A seller fills a cone of radius 3 cm and height 12 cm with ice cream, and puts a hemispherical scoop of radius 3 cm on top.",
      ["What is the volume of ice cream inside the cone, in terms of π?", "(1/3)π × 9 × 12 = 36π cm³"],
      ["What is the volume of the hemispherical scoop, in terms of π?", "(2/3)π × 27 = 18π cm³"],
      ["How many such ice creams can be made from a cylindrical tub of radius 15 cm and height 24 cm?", "One ice cream = 36π + 18π = 54π cm³.\nTub = π × 225 × 24 = 5400π cm³.\nNumber = 100.", "1 54π and 5400π cm³ | 1 100"],
      ["Find the slant height of the cone and the area of paper that covers its curved surface, in terms of π.", "l = √(9 + 144) = √153 = 3√17 cm.\nArea = π × 3 × 3√17 = 9√17 π cm².", "1 3√17 cm | 1 9√17 π cm²"]),
  ],
};
