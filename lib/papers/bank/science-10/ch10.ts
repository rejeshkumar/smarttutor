import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 10, The Human Eye and the Colourful World. */
export const ch10: BankChapter = {
  match: /human eye|colourful world/i,
  mcq: [
    mcq("The image of an object is formed in the human eye on the", "retina", "cornea", "iris", "pupil", "The retina is the light-sensitive screen of the eye."),
    mcq("The ability of the eye lens to change its focal length is called", "accommodation", "dispersion", "presbyopia", "refraction", "The ciliary muscles change the curvature of the lens."),
    mcq("The near point of a normal young adult's eye is about", "25 cm", "2.5 cm", "2.5 m", "infinity", "Objects closer than 25 cm cannot be seen clearly without strain."),
    mcq("Myopia is corrected by using", "a concave lens", "a convex lens", "a bifocal lens", "a cylindrical glass slab", "A diverging lens brings the image back onto the retina."),
    mcq("When white light passes through a prism, the colour that bends the least is", "red", "violet", "blue", "green", "Red light has the greatest speed in glass and bends least."),
    mcq("The splitting of white light into its colours is called", "dispersion", "scattering", "reflection", "accommodation", "The band of colours obtained is called a spectrum."),
    mcq("The part of the eye that controls the amount of light entering it is the", "pupil", "retina", "optic nerve", "ciliary muscle", "The iris changes the size of the pupil, and the pupil controls the light."),
    mcq("The twinkling of stars is due to", "atmospheric refraction", "dispersion of light", "total darkness of the sky", "scattering by dust", "Starlight bends by changing amounts as the refractive index of air keeps changing."),
    mcq("The visible path of a beam of light through a room full of dust or smoke is due to", "the Tyndall effect", "dispersion", "atmospheric refraction", "myopia", "Tiny particles scatter the light, which makes the beam visible."),
    mcq("A person uses a lens of power −0.5 D. The defect of vision is", "myopia", "hypermetropia", "presbyopia", "cataract", "A negative power means a concave lens, which corrects short-sightedness."),
  ],
  ar: [
    ar("The clear sky looks blue.", "Fine particles in air scatter light of shorter wavelengths more strongly than red light.", 0, "Blue light has a shorter wavelength, so more of it is scattered and enters our eyes."),
    ar("The planets do not twinkle.", "Planets are much farther from the Earth than the stars.", 2, "Planets are much closer than stars and act as a collection of many point sources, so the changes average out. The reason is false."),
  ],
  two: [
    q("Why can a person with normal eyes not see objects clearly when they are closer than 25 cm?", "The focal length of the eye lens cannot be decreased below a certain limit.\nSo the image is not formed sharply on the retina and the person feels strain.", "1 Limit of the focal length | 1 Image not sharp on the retina"),
    q("What is presbyopia? How is it corrected if a person also has myopia?", "The loss of the power of accommodation with age, as the ciliary muscles weaken and the lens becomes less flexible.\nBy bifocal lenses: the upper part is concave for distant vision and the lower part convex for near vision.", "1 Meaning | 1 Bifocal lenses"),
    q("Why does the sky look dark to an astronaut in space?", "There is no atmosphere at such great heights.\nSo sunlight is not scattered, and the sky looks dark.", "1 No atmosphere | 1 No scattering"),
    q("A student cannot read the blackboard from the last row. Name the defect and the lens needed. Write one possible cause of the defect.", "Myopia, corrected with a concave lens.\nCause: the eye lens is too curved, or the eyeball is too long.", "1 Defect and lens | 1 Cause"),
  ],
  three: [
    q("The far point of a myopic person is 80 cm in front of the eye. Find the nature and power of the lens needed to see distant objects clearly.", "The lens should form the image of a distant object at 80 cm: u = −∞, v = −80 cm\n1/f = 1/v − 1/u, so f = −80 cm = −0.8 m\nP = 1/(−0.8) = −1.25 D, a concave lens", "1 u and v | 1 f = −80 cm | 1 −1.25 D, concave"),
    q("The near point of a hypermetropic eye is 1 m. Find the power of the lens needed to correct the defect. Take the near point of a normal eye as 25 cm.", "u = −25 cm, v = −100 cm\n1/f = 1/v − 1/u = −1/100 + 1/25 = 3/100, so f = 33.3 cm = 1/3 m\nP = +3 D (convex lens)", "1 u and v | 1 f = 33.3 cm | 1 +3 D"),
    q("Explain how a rainbow is formed. In which direction, compared with the Sun, is it seen?", "Tiny water drops in the air act like small prisms.\nThey refract and disperse sunlight, reflect it internally and refract it again as it comes out, so we see different colours.\nIt is always seen in the direction opposite to the Sun.", "1 Drops act as prisms | 1 Refraction, dispersion and internal reflection | 1 Opposite to the Sun"),
    q("Why do we see the Sun about 2 minutes before the actual sunrise?", "The air near the Earth is denser than the air above, so its refractive index is higher.\nLight from the Sun below the horizon bends towards the Earth as it passes through the atmosphere.\nSo the Sun appears higher than it really is, and we see it about 2 minutes early.", "1 Refractive index changes with height | 1 Light bends | 1 Sun appears raised"),
    q("How does the eye adjust itself to see a distant object and a nearby object clearly?", "The ciliary muscles change the thickness of the eye lens.\nFor distant objects the muscles relax, the lens becomes thin and its focal length increases.\nFor nearby objects the muscles contract, the lens becomes thicker and its focal length decreases.", "1 Ciliary muscles | 1 Distant object | 1 Nearby object"),
  ],
  five: [
    q("(i) Write the function of each part of the eye: cornea, iris, eye lens, retina, optic nerve.\n(ii) What happens to the pupil when we go from bright sunlight into a dim room?", "Cornea: the transparent front part, where most of the refraction takes place\nIris: controls the size of the pupil\nEye lens: makes the fine adjustment to focus the image on the retina\nRetina: light-sensitive screen that makes electrical signals; optic nerve: carries the signals to the brain\n(ii) The pupil becomes larger to let in more light.", "1 Cornea | 1 Iris | 1 Eye lens | 1 Retina and optic nerve | 1 Pupil becomes larger"),
    q("(i) What is hypermetropia? Write two causes.\n(ii) Where is the image of a nearby object formed in such an eye?\n(iii) How does a suitable lens correct it?", "(i) A defect in which a person can see distant objects clearly but not nearby ones.\nCauses: the focal length of the eye lens is too long; the eyeball is too small.\n(ii) Behind the retina\n(iii) A convex lens gives the extra converging power needed, so the image is formed on the retina.", "1 Meaning | 2 Two causes | 1 Behind the retina | 1 Convex lens and its action"),
    q("(i) What is dispersion of white light? Name the seven colours in order.\n(ii) Why do the colours separate in a prism?\n(iii) What happens when a second identical prism is placed upside down after the first? What did Newton conclude?", "(i) The splitting of white light into its colours: violet, indigo, blue, green, yellow, orange, red.\n(ii) Different colours travel with different speeds in glass and bend through different angles.\n(iii) The colours combine again to form a beam of white light.\nNewton concluded that sunlight is made up of seven colours.", "1 Meaning | 1 Seven colours in order | 1 Bend by different angles | 1 White light again | 1 Conclusion"),
    q("Give reasons:\n(i) Danger signals are red.\n(ii) Stars twinkle.\n(iii) A beam of sunlight becomes visible in a dense forest.\n(iv) The violet colour is at the lower end of the spectrum when light passes through a prism resting on its base.\n(v) We need two eyes and not one.", "(i) Red light is scattered the least by fog or smoke, so it can be seen from far.\n(ii) The light of stars is refracted by changing amounts in the moving layers of air.\n(iii) Tiny water droplets in the mist scatter the light (Tyndall effect).\n(iv) Violet light bends the most towards the base.\n(v) Two eyes give a wider field of view and help us to judge depth.", "1 Part (i) | 1 Part (ii) | 1 Part (iii) | 1 Part (iv) | 1 Part (v)"),
  ],
  cases: [
    caseStudy("New spectacles", "Ishaan, a Class 10 student, holds books close to his eyes and cannot read the number of a bus until it is quite near. The eye doctor finds that he can see clearly only up to 2 m and gives him spectacles.",
      ["Name the defect in his eyes.", "Myopia (short-sightedness)"],
      ["Where is the image of a distant bus formed in his eyes?", "In front of the retina"],
      ["Find the focal length and power of the lens he needs.", "f = −2 m\nP = 1/(−2) = −0.5 D", "1 f = −2 m | 1 −0.5 D"],
      ["Ishaan's grandmother needs glasses only to read. Which defect may she have, and which lens does she need? Give the reason for the defect.", "Presbyopia (or hypermetropia), corrected with a convex lens\nWith age the ciliary muscles weaken and the eye lens becomes less flexible.", "1 Defect and lens | 1 Reason"]),
    caseStudy("Eyes after us", "A family decides to donate the eyes of a grandparent who has died. The eye bank team reaches the house within a few hours. The doctor says that the corneas may give sight to two people who have corneal blindness.",
      ["Which part of the donated eye is transplanted?", "The cornea"],
      ["Within how many hours of death should the eyes be removed?", "4 to 6 hours"],
      ["What is the job of the cornea in a healthy eye?", "It is the transparent front covering through which light enters the eye.\nMost of the refraction of light takes place at its outer surface.", "1 Lets light in | 1 Most of the refraction"],
      ["Some old people have a milky, cloudy eye lens. What is this condition called and how can sight be restored?", "Cataract\nBy an operation (cataract surgery)", "1 Cataract | 1 Surgery"]),
  ],
};
