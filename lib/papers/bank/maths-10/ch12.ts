import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 12, Surface Areas and Volumes: combined solids only, as in the present book. */
export const ch12: BankChapter = {
  match: /surface area|volume/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("Two cubes each of volume 64 cm³ are joined end to end. The surface area of the cuboid formed is", "160 cm²", "192 cm²", "128 cm²", "96 cm²", "The cuboid is 8 × 4 × 4: 2(32 + 16 + 32) = 160 cm²."),
    mcq("A solid is a cone on a hemisphere, both of radius 1 cm. The height of the cone is 1 cm. Its volume is", "π cm³", "2π cm³", "π/3 cm³", "4π/3 cm³", "π/3 + 2π/3 = π cm³."),
    mcq("The total surface area of a solid hemisphere of radius r is", "3πr²", "2πr²", "4πr²", "πr²", "Curved part 2πr² + flat part πr² = 3πr²."),
    mcq("A cylinder and a cone have the same base radius and the same height. The ratio of their volumes is", "3 : 1", "1 : 3", "2 : 1", "1 : 1", "The volume of the cone is one-third of πr²h."),
    mcq("The slant height of a cone of radius 5 cm and height 12 cm is", "13 cm", "17 cm", "7 cm", "√119 cm", "√(25 + 144) = 13 cm."),
    mcq("The largest sphere that fits in a cube of side 14 cm has radius", "7 cm", "14 cm", "7√2 cm", "3.5 cm", "Its diameter is equal to the side of the cube."),
    mcq("A tent is a cylinder with a cone on top. The area of canvas needed for it is", "curved surface of cylinder + curved surface of cone", "total surface of cylinder + curved surface of cone", "total surface of cylinder + total surface of cone", "volume of cylinder + volume of cone", "The top of the cylinder is open under the cone and the ground is not covered."),
    mcq("A solid is made of a cylinder with a hemisphere at each end. The total height is 19 cm and the diameter 7 cm. The height of the cylinder is", "12 cm", "15.5 cm", "5 cm", "26 cm", "19 − 3.5 − 3.5 = 12 cm."),
    mcq("The volume of a hemisphere of radius 3 cm is", "18π cm³", "36π cm³", "9π cm³", "27π cm³", "2/3 × π × 27 = 18π cm³."),
    mcq("A hemisphere and a cone stand on equal bases and have equal volumes. The ratio of the height of the cone to its radius is", "2 : 1", "1 : 2", "1 : 1", "3 : 1", "⅓πr²h = ⅔πr³ gives h = 2r."),
  ],
  ar: [
    ar("The total surface area of a solid hemisphere of radius 7 cm is 462 cm². (π = 22/7)", "The volume of a hemisphere of radius r is ⅔πr³.", 1, "3πr² = 3 × 22/7 × 49 = 462 cm². The formula for the volume is true but does not explain the surface area."),
    ar("When two solids are joined, the surface area of the new solid is the sum of their total surface areas.", "The faces that are joined together are no longer part of the outer surface.", 3, "The joined faces are hidden, so the surface area is less than the sum. The assertion is false."),
  ],
  two: [
    q("A toy is a cone of radius 3.5 cm on a hemisphere of the same radius. The total height of the toy is 15.5 cm. Find the slant height of the cone.", "Height of cone = 15.5 − 3.5 = 12 cm\nl = √(12² + 3.5²) = √156.25 = 12.5 cm", "1 12 cm | 1 12.5 cm"),
    q("Three cubes of side 5 cm are joined end to end. Find the surface area of the cuboid formed.", "Cuboid: 15 × 5 × 5\n2(75 + 25 + 75) = 350 cm²", "1 Dimensions | 1 350 cm²"),
    q("A vessel is a hollow hemisphere with a hollow cylinder on top. The diameter of the hemisphere is 14 cm and the total height of the vessel is 13 cm. Find its inner surface area. (π = 22/7)", "r = 7 cm and the height of the cylinder = 6 cm\nArea = 2πrh + 2πr² = 2 × 22/7 × 7(6 + 7) = 572 cm²", "1 Height 6 cm | 1 572 cm²"),
    q("A solid is a cylinder of radius 7 cm and height 10 cm with a cone of the same radius and height 6 cm on top. Find its volume. (π = 22/7)", "Volume = πr²(10 + 6/3) = 22/7 × 49 × 12\n= 1848 cm³", "1 Adds the two volumes | 1 1848 cm³"),
    q("From a solid cylinder of height 2.4 cm and diameter 1.4 cm, a cone of the same height and diameter is hollowed out. Find the total surface area of the solid left. (π = 22/7)", "l = √(2.4² + 0.7²) = 2.5 cm\nArea = 2πrh + πr² + πrl = 22/7 × 0.7 × (4.8 + 0.7 + 2.5) = 17.6 cm²", "1 l = 2.5 cm | 1 17.6 cm²"),
  ],
  three: [
    q("A medicine capsule is a cylinder with a hemisphere at each end. Its total length is 14 mm and its diameter is 5 mm. Find its surface area. (π = 22/7)", "r = 2.5 mm, cylinder height = 14 − 5 = 9 mm\nArea = 2πrh + 4πr² = 2πr(h + 2r) = 2 × 22/7 × 2.5 × 14\n= 220 mm²", "1 Height 9 mm | 1 Formula with values | 1 220 mm²"),
    q("A cubical block of side 7 cm has a hemisphere of the greatest possible diameter on top of it. Find the surface area of the solid. (π = 22/7)", "Diameter = 7 cm, r = 3.5 cm\nArea = 6a² − πr² + 2πr² = 6 × 49 + πr²\n= 294 + 38.5 = 332.5 cm²", "1 r = 3.5 cm | 1 6a² + πr² | 1 332.5 cm²"),
    q("A toy is a cone of radius 3.5 cm on a hemisphere of the same radius, and its total height is 15.5 cm. The slant height of the cone is 12.5 cm. Find the total surface area of the toy. (π = 22/7)", "Cone: πrl = 22/7 × 3.5 × 12.5 = 137.5 cm²\nHemisphere: 2πr² = 77 cm²\nTotal = 214.5 cm²", "1 137.5 cm² | 1 77 cm² | 1 214.5 cm²"),
    q("A gulab jamun is a cylinder with two hemispherical ends, 5 cm long and 2.8 cm in diameter. It holds sugar syrup up to 30% of its volume. Find the syrup in 45 gulab jamuns. (π = 22/7)", "r = 1.4 cm, cylinder height = 2.2 cm\nVolume = πr²(h + 4r/3) = 6.16 × (2.2 + 1.8667) = 25.05 cm³\nSyrup = 45 × 0.3 × 25.05 = 338 cm³ (approx.)", "1 r and h | 1 25.05 cm³ | 1 338 cm³"),
    q("A cylindrical glass has an inner diameter of 5 cm and a height of 10 cm, but its bottom has a hemisphere raised inside it. Find how much the glass seems to hold and how much it really holds. (π = 3.14)", "Seems to hold = 3.14 × 2.5² × 10 = 196.25 cm³\nHemisphere = 2/3 × 3.14 × 2.5³ = 32.71 cm³\nReally holds = 163.54 cm³", "1 196.25 cm³ | 1 32.71 cm³ | 1 163.54 cm³"),
  ],
  five: [
    q("A tent is a cylinder of height 2.1 m and diameter 4 m, with a conical top of slant height 2.8 m.\n(i) Find the area of canvas needed.\n(ii) Find its cost at ₹ 500 per m². (The base is not covered; π = 22/7)", "r = 2 m\nCylinder: 2πrh = 2 × 22/7 × 2 × 2.1 = 26.4 m²\nCone: πrl = 22/7 × 2 × 2.8 = 17.6 m²\n(i) Total = 44 m²\n(ii) Cost = 44 × 500 = ₹ 22,000", "1 Uses the two curved surfaces | 1 26.4 m² | 1 17.6 m² | 1 44 m² | 1 ₹ 22,000"),
    q("A solid iron pole is a cylinder of height 220 cm and base diameter 24 cm, with another cylinder of height 60 cm and radius 8 cm on top. Find the mass of the pole if 1 cm³ of iron has a mass of about 8 g. (π = 3.14)", "Lower cylinder = 3.14 × 144 × 220 = 99475.2 cm³\nUpper cylinder = 3.14 × 64 × 60 = 12057.6 cm³\nTotal = 111532.8 cm³\nMass = 111532.8 × 8 = 892262.4 g\n= 892.26 kg", "1 99475.2 cm³ | 1 12057.6 cm³ | 1 Total volume | 1 Mass in g | 1 892.26 kg"),
    q("A solid is a cone of height 120 cm and radius 60 cm standing on a hemisphere of radius 60 cm. It is placed upright in a right circular cylinder full of water so that it touches the bottom. The cylinder has radius 60 cm and height 180 cm. Find the volume of the solid and the volume of water left in the cylinder. (π = 22/7)", "Cone = ⅓π × 3600 × 120 = 144000π cm³\nHemisphere = ⅔π × 216000 = 144000π cm³\nSolid = 288000π cm³ = 905142.86 cm³\nCylinder = π × 3600 × 180 = 648000π cm³\nWater left = 360000π cm³ = 1131428.57 cm³ (about 1.131 m³)", "1 Cone | 1 Hemisphere | 1 Volume of the solid | 1 Cylinder 648000π cm³ | 1 1.131 m³"),
  ],
  cases: [
    caseStudy("The grain silo", "A farmer stores grain in a silo made of a cylinder with a hemispherical dome on top. The cylinder has radius 7 m and height 9 m. (Use π = 22/7)",
      ["What is the total height of the silo?", "9 + 7 = 16 m"],
      ["Write the formula for the volume of the silo in terms of r and h, where h is the height of the cylinder.", "πr²h + ⅔πr³"],
      ["Find the area of the outer surface of the silo to be painted, leaving out the base.", "2πrh + 2πr² = 2 × 22/7 × 7 × (9 + 7)\n= 704 m²", "1 Adds the two curved surfaces | 1 704 m²"],
      ["Find the volume of the cylindrical part.", "22/7 × 49 × 9\n= 1386 m³", "1 Formula with values | 1 1386 m³"]),
    caseStudy("The ice-cream cone", "A shop fills a cone of radius 3 cm and height 12 cm completely with ice cream and adds a hemisphere of ice cream of the same radius on top. (Take answers in terms of π.)",
      ["What is the total height of the cone with the ice cream on top?", "15 cm"],
      ["Find the volume of ice cream inside the cone.", "⅓ × π × 9 × 12 = 36π cm³"],
      ["Find the total volume of ice cream in one serving.", "Hemisphere = ⅔ × π × 27 = 18π cm³\nTotal = 36π + 18π = 54π cm³", "1 18π cm³ | 1 54π cm³"],
      ["Find how many servings of 54π cm³ each can be made from a full cylindrical tub of radius 12 cm and height 15 cm.", "Tub = π × 144 × 15 = 2160π cm³\n2160π ÷ 54π = 40 servings", "1 2160π cm³ | 1 40"]),
  ],
};
