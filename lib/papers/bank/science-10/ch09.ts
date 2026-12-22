import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 9, Light: Reflection and Refraction. */
export const ch09: BankChapter = {
  match: /light|reflection|refraction/i,
  mcq: [
    mcq("The focal length of a spherical mirror of radius of curvature 30 cm is", "15 cm", "30 cm", "60 cm", "10 cm", "f = R/2 = 15 cm in size."),
    mcq("The mirror used as a rear-view mirror in vehicles is", "convex", "concave", "plane", "cylindrical", "A convex mirror gives an erect image and a wide field of view."),
    mcq("An object is placed at the centre of curvature of a concave mirror. The image is", "real, inverted and of the same size", "virtual, erect and larger", "real, inverted and smaller", "virtual, erect and smaller", "The image forms at C itself, with the same size."),
    mcq("The power of a lens of focal length +50 cm is", "+2 D", "−2 D", "+0.5 D", "+50 D", "P = 1/f = 1/0.5 = +2 D."),
    mcq("The refractive index of glass is 1.5. The speed of light in it is (c = 3 × 10⁸ m/s)", "2 × 10⁸ m/s", "4.5 × 10⁸ m/s", "3 × 10⁸ m/s", "1.5 × 10⁸ m/s", "v = c/n = 3 × 10⁸/1.5."),
    mcq("A ray of light going from air into water", "bends towards the normal", "bends away from the normal", "goes straight at every angle", "comes back into air", "Water is optically denser than air, so light slows down and bends towards the normal."),
    mcq("The magnification of an image is −1. The image is", "real and of the same size", "virtual and of the same size", "real and larger", "virtual and smaller", "The minus sign shows a real, inverted image, and size 1 shows that it is as large as the object."),
    mcq("A ray passing through the centre of curvature of a concave mirror after reflection", "goes back along the same path", "passes through the focus", "becomes parallel to the principal axis", "stops at the mirror", "It falls on the mirror along the normal."),
    mcq("A dentist uses a concave mirror because it gives", "an enlarged image of a tooth placed near it", "a small image of the tooth", "a real image inside the mouth", "a wide view of the room", "When the object is between the pole and the focus, the image is erect and enlarged."),
    mcq("Two thin lenses of power +3.5 D and −2.5 D are kept in contact. The power of the combination is", "+1 D", "+6 D", "−1 D", "−6 D", "P = P₁ + P₂ = +3.5 − 2.5 = +1 D."),
  ],
  ar: [
    ar("A ray of light entering a glass slab obliquely comes out parallel to its first direction.", "The bending of the ray at the two parallel faces of the slab is equal and opposite.", 0, "The two equal and opposite bendings cancel each other, and the ray is only shifted sideways."),
    ar("A convex mirror always forms a virtual image of a real object.", "A convex mirror always forms an enlarged image of a real object.", 2, "The image in a convex mirror is virtual, erect and always smaller than the object, so the reason is false."),
  ],
  two: [
    q("State the two laws of refraction of light.", "The incident ray, the refracted ray and the normal at the point of incidence all lie in the same plane.\nFor a given pair of media and colour of light, sin i/sin r is a constant (Snell's law).", "1 First law | 1 Snell's law"),
    q("The refractive index of diamond is 2.42. What does this mean? In which does light travel slower, diamond or water (n = 1.33)?", "The speed of light in vacuum (air) is 2.42 times its speed in diamond.\nLight travels slower in diamond, as its refractive index is higher.", "1 Meaning | 1 Diamond"),
    q("An object 5 cm high forms a real image 10 cm high in a concave mirror. Find the magnification. If the object is 15 cm from the mirror, where is the image?", "m = −10/5 = −2\nm = −v/u, so −2 = −v/(−15) and v = −30 cm, 30 cm in front of the mirror", "1 m = −2 | 1 30 cm in front"),
    q("A convex lens has a focal length of 25 cm. Find its power. What would be the power of a concave lens of the same focal length?", "P = 1/0.25 = +4 D\nConcave lens: −4 D", "1 +4 D | 1 −4 D"),
  ],
  three: [
    q("An object is placed 10 cm in front of a convex mirror of focal length 15 cm. Find the position and nature of the image.", "u = −10 cm, f = +15 cm\n1/v = 1/f − 1/u = 1/15 + 1/10 = 1/6, so v = +6 cm\nThe image is 6 cm behind the mirror, virtual, erect and smaller (m = +0.6).", "1 Formula with signs | 1 v = +6 cm | 1 Nature"),
    q("A concave lens has a focal length of 15 cm. At what distance should an object be placed so that its image is 10 cm from the lens? Find the magnification.", "f = −15 cm, v = −10 cm\n1/u = 1/v − 1/f = −1/10 + 1/15 = −1/30, so u = −30 cm\nm = v/u = +1/3", "1 Formula with signs | 1 u = −30 cm | 1 m = +1/3"),
    q("Light enters a medium from air at an angle of incidence of 45° and the angle of refraction is 30°. Find the refractive index of the medium and the speed of light in it. (c = 3 × 10⁸ m/s, √2 = 1.41)", "n = sin 45°/sin 30° = (1/√2) ÷ (1/2) = √2 = 1.41\nv = c/n = 3 × 10⁸/1.41\n= 2.13 × 10⁸ m/s (approx.)", "1 n = √2 | 1 v = c/n | 1 2.13 × 10⁸ m/s"),
    q("Describe the image formed by a convex lens when the object is (i) beyond 2F₁, (ii) at 2F₁, (iii) between F₁ and the optical centre.", "(i) Between F₂ and 2F₂; real, inverted, smaller\n(ii) At 2F₂; real, inverted, same size\n(iii) On the same side as the object; virtual, erect, enlarged", "1 Part (i) | 1 Part (ii) | 1 Part (iii)"),
    q("How will you find the rough focal length of a concave mirror? Why should this not be done by looking directly at the Sun's image?", "Hold the mirror facing a distant object such as a tree and move a white screen in front of it until a sharp, inverted image is formed.\nThe distance between the mirror and the screen is the rough focal length, as rays from a distant object are nearly parallel and meet at the focus.\nThe Sun's concentrated light can damage the eyes.", "1 Sharp image of a distant object | 1 Distance is the focal length, with reason | 1 Damage to the eyes"),
  ],
  five: [
    q("An object 5 cm high is placed 25 cm from a convex lens of focal length 10 cm.\n(i) Find the position of the image.\n(ii) Find its size and nature.\n(iii) Find the power of the lens.", "(i) u = −25 cm, f = +10 cm\n1/v = 1/f + 1/u = 1/10 − 1/25 = 3/50\nv = +16.67 cm (50/3 cm) on the other side of the lens\n(ii) m = v/u = −2/3, so the size = 5 × 2/3 = 3.33 cm. The image is real and inverted.\n(iii) P = 1/0.10 = +10 D", "1 Formula with signs | 1 v = +16.67 cm | 1 Size 3.33 cm | 1 Real and inverted | 1 +10 D"),
    q("An object 7 cm high is placed 27 cm in front of a concave mirror of focal length 18 cm.\n(i) At what distance should a screen be placed to get a sharp image?\n(ii) Find the size and nature of the image.\n(iii) What happens to the image if the object is moved to 10 cm from the mirror?", "(i) u = −27 cm, f = −18 cm\n1/v = 1/f − 1/u = −1/18 + 1/27 = −1/54\nv = −54 cm, so the screen is 54 cm in front of the mirror\n(ii) m = −v/u = −2; size = 14 cm, real and inverted\n(iii) The object is then between the pole and the focus, so the image is virtual, erect and enlarged, behind the mirror. It cannot be got on a screen.", "1 Formula with signs | 1 54 cm in front | 1 14 cm | 1 Real and inverted | 1 Virtual, erect and enlarged"),
    q("(i) Define the principal focus and the optical centre of a convex lens.\n(ii) State the path after refraction of a ray that falls on a convex lens parallel to the principal axis, a ray through the optical centre, and a ray through the first focus.", "(i) Principal focus: the point on the principal axis where rays parallel to the axis meet after refraction.\nOptical centre: the central point of the lens. A ray through it passes without bending.\n(ii) Parallel ray: passes through the focus on the other side.\nRay through the optical centre: goes straight.\nRay through the first focus: comes out parallel to the principal axis.", "1 Principal focus | 1 Optical centre | 1 Parallel ray | 1 Ray through the centre | 1 Ray through the focus"),
    q("The image of a needle placed 45 cm from a lens is formed on a screen placed 90 cm on the other side of the lens.\n(i) Name the type of lens, with a reason.\n(ii) Find its focal length.\n(iii) If the needle is 5 cm high, find the size of its image.", "(i) Convex, because the image is on a screen and so is real.\n(ii) u = −45 cm, v = +90 cm\n1/f = 1/v − 1/u = 1/90 + 1/45 = 1/30, so f = +30 cm\n(iii) m = v/u = −2, so the size = 10 cm (inverted)", "1 Convex with reason | 1 Formula with signs | 1 f = 30 cm | 1 m = −2 | 1 10 cm"),
  ],
  cases: [
    caseStudy("The make-up mirror", "Anita buys a round mirror for a dressing table. When she holds it close to her face, her image is erect and larger. When she moves far away from it, her image becomes upside down.",
      ["Which type of mirror is it?", "Concave mirror"],
      ["Where should her face be, compared with the focus, to see an erect image?", "Between the pole and the focus of the mirror"],
      ["The focal length of the mirror is 40 cm and her face is 20 cm from it. Where is the image formed?", "u = −20 cm, f = −40 cm\n1/v = −1/40 + 1/20 = 1/40, so v = +40 cm, 40 cm behind the mirror", "1 Formula with signs | 1 40 cm behind"],
      ["For the image at v = +40 cm and u = −20 cm, find the magnification. What does its sign tell?", "m = −v/u = −40/(−20) = +2\nThe plus sign shows that the image is erect (virtual).", "1 +2 | 1 Erect and virtual"]),
    caseStudy("The bent pencil", "Kiran puts a pencil slantwise in a glass of water. It looks bent at the surface of the water. A coin at the bottom of a bowl, which could not be seen from the side, becomes visible when water is poured into the bowl.",
      ["Which property of light explains both these observations?", "Refraction of light"],
      ["Does light bend towards or away from the normal as it goes from water to air?", "Away from the normal"],
      ["Why does the coin become visible when water is poured?", "Light from the coin bends away from the normal as it comes out of the water into air, and reaches the eye.\nThe coin appears to be raised above its real position.", "1 Light bends and reaches the eye | 1 Coin appears raised"],
      ["Light travels at 2.25 × 10⁸ m/s in water. Find the refractive index of water. Will the pencil look equally bent in a liquid of refractive index 1.47? (c = 3 × 10⁸ m/s)", "n = 3 × 10⁸/(2.25 × 10⁸) = 1.33\nNo, it will look more bent, as the light bends more.", "1 1.33 | 1 More bent"]),
  ],
};
