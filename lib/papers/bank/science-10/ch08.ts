import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 8, Heredity: Mendel's work and the sex of a child. */
export const ch08: BankChapter = {
  match: /heredity/i,
  mcq: [
    mcq("The plant used by Mendel for his experiments was the", "garden pea", "maize", "rose", "sweet potato", "Garden pea (Pisum sativum) has several clearly visible contrasting characters."),
    mcq("A cross between a pure tall (TT) and a pure short (tt) pea plant gives in the F₁ generation", "all tall plants", "all short plants", "tall and short plants in the ratio 3 : 1", "plants of medium height", "All F₁ plants are Tt, and T is dominant."),
    mcq("In a monohybrid cross, the ratio of tall to short plants in the F₂ generation is", "3 : 1", "1 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1", "TT, Tt, Tt are tall and tt is short."),
    mcq("The sex chromosomes in a human male are", "XY", "XX", "YY", "XO", "Males have one X and one Y chromosome."),
    mcq("The section of DNA that gives information for one protein is called a", "gene", "chromosome", "gamete", "trait", "A gene is the part of DNA that provides information for a protein."),
    mcq("A pea plant with round and yellow seeds is crossed with one with wrinkled and green seeds, both pure. The F₁ seeds are all", "round and yellow", "wrinkled and green", "round and green", "wrinkled and yellow", "Round and yellow are the dominant traits."),
    mcq("The ratio of phenotypes in the F₂ generation of a dihybrid cross is", "9 : 3 : 3 : 1", "3 : 1", "1 : 2 : 1", "1 : 1 : 1 : 1", "The two pairs of traits are inherited independently."),
    mcq("A cross Tt × tt gives tall and short plants in the ratio", "1 : 1", "3 : 1", "1 : 3", "2 : 1", "Half the offspring are Tt (tall) and half are tt (short)."),
    mcq("The number of pairs of chromosomes in a human body cell is", "23", "46", "22", "24", "There are 46 chromosomes in 23 pairs."),
    mcq("A child inherits an X chromosome from the father. The child will be", "a girl", "a boy", "either a girl or a boy", "a twin", "The mother always gives an X, so an X from the father makes XX."),
  ],
  ar: [
    ar("In human beings, the sex of the child depends on the sperm that fertilises the egg.", "Half of the sperms carry an X chromosome and half carry a Y chromosome, while all eggs carry an X.", 0, "An X-carrying sperm gives a girl and a Y-carrying sperm gives a boy."),
    ar("A trait that is not seen in the F₁ generation is lost for ever.", "A recessive trait is expressed only when both copies of the gene are of the recessive kind.", 3, "The recessive trait appears again in the F₂ generation, so it is not lost. The assertion is false."),
  ],
  two: [
    q("Define dominant and recessive traits with one example of each from the pea plant.", "Dominant: the trait that shows even when only one copy of its gene is present, such as tallness.\nRecessive: the trait that shows only when both copies are of its kind, such as shortness.", "1 Dominant with example | 1 Recessive with example"),
    q("Why did Mendel choose the garden pea for his experiments? Write two reasons.", "It has several easily seen contrasting characters.\nIt has a short life cycle, gives many seeds and can be self-pollinated or cross-pollinated easily (any two).", "1 First reason | 1 Second reason"),
    q("How do genes control the characteristics of an organism? Explain with the height of a plant.", "A gene gives the information to make a protein (enzyme). If the enzyme works well, enough of the growth hormone is made and the plant is tall.\nIf the gene is altered and the enzyme is less efficient, less hormone is made and the plant is short.", "1 Gene makes a protein | 1 Effect on height"),
    q("A man with blood group A marries a woman with blood group O, and their daughter has blood group O. Can we tell from this which of the two traits, A or O, is dominant? Give a reason.", "No, this information is not enough.\nThe daughter got one O gene from each parent, so the father may carry both A and O. We would need data of more children or families to decide.", "1 No | 1 Reason"),
  ],
  three: [
    q("Show with a cross how the sex of a child is determined in human beings.", "Father XY, mother XX.\nSperms carry X or Y; all eggs carry X.\nX sperm + X egg → XX (girl); Y sperm + X egg → XY (boy). The chance of each is 50%.", "1 Chromosomes of the parents | 1 Kinds of gametes | 1 XX girl, XY boy, equal chances"),
    q("A pure tall pea plant (TT) is crossed with a pure short plant (tt), and the F₁ plants are self-pollinated. Give the F₁ genotype and the F₂ genotypes with their ratio.", "F₁: all Tt (tall)\nTt × Tt gives TT, Tt, Tt and tt\nGenotype ratio TT : Tt : tt = 1 : 2 : 1", "1 F₁ is Tt | 1 F₂ genotypes | 1 1 : 2 : 1"),
    q("How is an equal genetic contribution of male and female parents ensured in the offspring?", "Each body cell has two sets of chromosomes, one from each parent.\nGametes get only one set, so their number of chromosomes is half.\nWhen the two gametes fuse, the normal number is restored, half from the father and half from the mother.", "1 Two sets in body cells | 1 One set in each gamete | 1 Fusion restores the number"),
    q("In a pea plant, purple flowers (P) are dominant over white (p). A plant with purple flowers is crossed with one with white flowers, and half of the offspring have white flowers. What is the genotype of the purple parent? Show the cross.", "White offspring are pp, so each parent gave one p. The purple parent is Pp.\nPp × pp gives Pp, Pp, pp, pp\nHalf purple and half white, as found.", "1 Pp, with reason | 1 Cross | 1 Half purple, half white"),
    q("How did Mendel's experiments show that traits are inherited independently of each other?", "He crossed plants with round yellow seeds and plants with wrinkled green seeds. All F₁ seeds were round and yellow.\nOn selfing F₁, the F₂ seeds were of four kinds: round yellow, round green, wrinkled yellow and wrinkled green in the ratio 9 : 3 : 3 : 1.\nThe new combinations show that seed shape and seed colour are inherited independently.", "1 Cross and F₁ | 1 Four kinds in F₂ | 1 Conclusion from new combinations"),
  ],
  five: [
    q("A pea plant with violet flowers (VV) is crossed with a plant with white flowers (vv).\n(i) What is the colour of the F₁ flowers? Give a reason.\n(ii) Show the F₂ generation on selfing F₁ with a table (Punnett square).\n(iii) In 120 F₂ plants, how many are expected to have white flowers?", "(i) All violet, because they are Vv and violet (V) is dominant.\n(ii) Gametes V, v and V, v: VV, Vv, Vv, vv\nViolet : white = 3 : 1\n(iii) ¼ × 120 = 30 plants", "1 Violet with reason | 1 Gametes | 1 Four combinations | 1 3 : 1 | 1 30"),
    q("Pure plants with round yellow seeds (RRYY) are crossed with plants with wrinkled green seeds (rryy).\n(i) Write the genotype and appearance of the F₁ seeds.\n(ii) Write the gametes formed by F₁.\n(iii) Write the F₂ ratio of the four kinds of seeds.\n(iv) What does this cross show?", "(i) RrYy, round and yellow\n(ii) RY, Ry, rY, ry\n(iii) Round yellow 9 : round green 3 : wrinkled yellow 3 : wrinkled green 1\n(iv) The two traits are inherited independently of each other.", "1 F₁ | 1 Four gametes | 2 F₂ ratio with kinds | 1 Independent inheritance"),
    q("(i) What is heredity? What are variations?\n(ii) \"Only variations that give an advantage help an individual to survive.\" Explain with bacteria in a heat wave.\n(iii) Why do variations collect faster in organisms that reproduce sexually?", "(i) Heredity is the passing of characters from parents to offspring. Variations are the differences among individuals of a species.\n(ii) If some bacteria in a population can bear heat, they survive a heat wave.\nThe others die, and the survivors grow in number.\n(iii) In sexual reproduction the genes of two parents combine in new ways, in addition to the small errors in DNA copying.", "1 Heredity | 1 Variations | 1½ Bacteria in a heat wave | 1½ New combinations of genes"),
    q("(i) What are chromosomes and genes?\n(ii) How many copies of each gene does a pea plant have, and where do they come from?\n(iii) Explain why both TT and Tt plants are tall, but only tt plants are short.", "(i) Chromosomes are thread-like structures of DNA in the nucleus. Genes are parts of DNA that carry the information for traits.\n(ii) Two copies, one from each parent.\n(iii) T is dominant, so a single copy of it is enough to make the plant tall.\nThe recessive trait shows only when both copies are t.", "1 Chromosomes | 1 Genes | 1 Two copies, one from each parent | 1 One T is enough | 1 Both copies must be t"),
  ],
  cases: [
    caseStudy("Two kinds of coat", "In a kind of guinea pig, black fur (B) is dominant over white fur (b). A breeder crosses a pure black animal with a white one. All the young ones are black. The breeder then crosses two of these young ones with each other.",
      ["What is the genotype of the white parent?", "bb"],
      ["What is the genotype of the black young ones of the first cross?", "Bb"],
      ["What colours, and in what ratio, are expected in the second cross?", "Bb × Bb gives BB, Bb, Bb, bb\nBlack : white = 3 : 1", "1 Four combinations | 1 3 black : 1 white"],
      ["The breeder has a black animal and does not know whether it is BB or Bb. With which animal should it be crossed to find out? How will the result tell?", "It should be crossed with a white (bb) animal.\nIf any young one is white, the black animal is Bb. If all of many young ones are black, it is BB.", "1 Cross with bb | 1 How the result tells"]),
    caseStudy("Is it the mother?", "In a village a woman with three daughters is blamed by her family for not having a son. The health worker explains to them how the sex of a child is decided and tells them that nobody is to blame.",
      ["Which sex chromosomes does a woman have?", "XX"],
      ["Which chromosome must come from the father for the child to be a boy?", "Y"],
      ["Why is it wrong to blame the mother?", "All her eggs carry an X chromosome.\nThe sex of the child depends on whether the sperm carries X or Y, and this happens by chance.", "1 All eggs carry X | 1 Depends on the sperm"],
      ["The couple has three daughters. What is the probability that a fourth child is a boy? Give a reason.", "50% (1/2)\nHalf of the sperms carry Y each time, and earlier children make no difference.", "1 50% | 1 Reason"]),
  ],
};
