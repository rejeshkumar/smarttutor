import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 7, How do Organisms Reproduce? */
export const ch07: BankChapter = {
  match: /reproduc/i,
  mcq: [
    mcq("Which organism reproduces by budding?", "Yeast", "Amoeba", "Spirogyra", "Plasmodium", "A small bud grows on a yeast cell, separates and becomes a new cell."),
    mcq("Plasmodium, the malarial parasite, reproduces by", "multiple fission", "binary fission", "budding", "fragmentation", "It divides into many daughter cells at the same time."),
    mcq("New plants of Bryophyllum can grow from buds on its", "leaves", "roots", "flowers", "seeds only", "Buds in the notches along the leaf margin fall on soil and grow into new plants."),
    mcq("The male reproductive part of a flower is the", "stamen", "pistil", "sepal", "petal", "The stamen makes pollen grains in its anther."),
    mcq("In human beings, fertilisation takes place in the", "fallopian tube", "uterus", "ovary", "vagina", "The egg meets the sperm in the oviduct, or fallopian tube."),
    mcq("After fertilisation in a flower, the ovary becomes the", "fruit", "seed", "embryo", "petal", "The ovary ripens into the fruit and the ovules become seeds."),
    mcq("Testes are kept outside the abdomen because the formation of sperms needs", "a lower temperature than that of the body", "a higher temperature than that of the body", "more oxygen", "more light", "The scrotum keeps them slightly cooler than the rest of the body."),
    mcq("Which of these also protects against sexually transmitted infections?", "Condom", "Copper-T", "Oral pills", "Surgery", "A condom is a mechanical barrier that stops infection from passing between partners."),
    mcq("The tissue that supplies the embryo with food and oxygen from the mother's blood is the", "placenta", "ovary", "cervix", "fallopian tube", "The placenta is a disc embedded in the wall of the uterus with a large surface area."),
    mcq("Rhizopus (bread mould) reproduces by", "spore formation", "budding", "binary fission", "regeneration", "Its blob-like sporangia hold many spores that grow on a moist surface."),
  ],
  ar: [
    ar("Sexual reproduction gives more variation among offspring than asexual reproduction.", "In sexual reproduction the DNA of two individuals is combined.", 0, "The offspring gets a new combination of genes from two parents."),
    ar("DNA copying is an essential part of reproduction.", "DNA copying is always completely accurate.", 2, "The new cell needs its own DNA. The copying is not perfectly accurate, and this is how small variations arise."),
  ],
  two: [
    q("Write two advantages of growing plants by vegetative propagation.", "Plants bear flowers and fruits earlier than those grown from seeds.\nPlants that do not make seeds, such as banana and rose, can be grown, and all the new plants are like the parent (any two).", "1 First advantage | 1 Second advantage"),
    q("Differentiate between self-pollination and cross-pollination.", "Self-pollination: pollen goes to the stigma of the same flower or another flower of the same plant.\nCross-pollination: pollen goes to the stigma of a flower of another plant of the same kind.", "1 Self-pollination | 1 Cross-pollination"),
    q("What happens when the egg is not fertilised?", "The thick, spongy lining of the uterus is no longer needed.\nIt slowly breaks and comes out through the vagina as blood and mucus. This is menstruation, and it lasts for about 2 to 8 days.", "1 Lining not needed | 1 Menstruation"),
    q("Why is variation useful to a species, though not always to an individual?", "If the surroundings change greatly, most of the population may die.\nA few individuals with useful variations may survive and keep the species alive.", "1 Change in surroundings | 1 Some survive"),
  ],
  three: [
    q("Explain how fertilisation takes place in a flower after pollination.", "A pollen grain on the stigma grows a pollen tube down through the style to the ovary.\nThe male germ cell moves through the tube and enters an ovule.\nIt fuses with the female germ cell to form a zygote, which grows into an embryo.", "1 Pollen tube | 1 Male germ cell reaches the ovule | 1 Fusion forms a zygote"),
    q("What are the changes seen in boys and girls at puberty? Write one change common to both, one in boys and one in girls.", "Common: hair grows in the armpits and the genital area, and the skin may become oily.\nBoys: the voice cracks and facial hair grows.\nGirls: breast size increases and menstruation begins.", "1 Common change | 1 In boys | 1 In girls"),
    q("Describe binary fission in Amoeba. How is it different from fission in Leishmania?", "The nucleus of Amoeba divides into two.\nThe cytoplasm then divides, and two daughter cells are formed.\nAmoeba can divide in any plane, but Leishmania divides in a definite direction because of the whip-like structure at one end.", "1 Nucleus divides | 1 Cytoplasm divides | 1 Difference in the plane"),
    q("Write the functions of the ovary, the fallopian tube and the uterus in human females.", "Ovary: makes eggs and the hormone oestrogen\nFallopian tube: carries the egg to the uterus and is the place of fertilisation\nUterus: the embryo gets implanted and grows here until birth", "1 Ovary | 1 Fallopian tube | 1 Uterus"),
    q("What is regeneration? Why can more complex organisms not give rise to new individuals by regeneration?", "The ability of an organism to grow into a complete one from its cut parts, as in Hydra and Planaria.\nIt is carried out by specialised cells that divide and form the different cell types.\nComplex organisms are not just random collections of cells: their cells form tissues and organs in definite positions, so a part cannot grow into the whole body.", "1 Meaning with example | 1 Specialised cells | 1 Complex body organisation"),
  ],
  five: [
    q("(i) What is contraception? Why is it needed?\n(ii) Explain three types of contraceptive methods with one example of each.", "(i) Contraception is preventing pregnancy. It lets a couple plan the number of children and the gap between them, and protects the health of the mother.\n(ii) Barrier methods stop sperms from reaching the egg: condoms.\nChemical methods change the hormone balance so that eggs are not released: oral pills.\nThe intrauterine device Copper-T is placed in the uterus to prevent pregnancy.\n(Surgical methods, in which the vas deferens or the fallopian tubes are blocked, are also correct.)", "1 Meaning | 1 Need | 3 Three methods with examples"),
    q("(i) Trace the path of sperms from the testis to the outside of the body.\n(ii) Write the functions of the testis, the seminal vesicles and the prostate gland.", "(i) Testis → vas deferens → urethra (common passage for sperms and urine) → outside\n(ii) Testis: makes sperms and the hormone testosterone\nSeminal vesicles and prostate gland: add their secretions to the sperms, so that they are in a fluid\nThis makes their transport easier and gives them nutrition.", "2 Path | 1 Testis | 1 Secretions of the glands | 1 Use of the fluid"),
    q("(i) Name the parts of a bisexual flower that take part in reproduction and write their functions.\n(ii) What happens to the ovule, the ovary and the petals after fertilisation?", "(i) Stamen: the anther makes pollen grains, and the filament holds the anther.\nPistil: the sticky stigma receives pollen, the style is the path for the pollen tube, and the ovary holds the ovules.\n(ii) The ovule becomes the seed.\nThe ovary ripens to form the fruit.\nThe petals usually shrivel and fall off.", "1 Stamen | 1 Pistil | 1 Ovule | 1 Ovary | 1 Petals"),
    q("(i) What happens to a fertilised egg in a human female until the birth of the child?\n(ii) What is the role of the placenta?", "(i) The zygote divides many times to form an embryo as it moves to the uterus.\nThe embryo is implanted in the thick lining of the uterus.\nIt develops organs there and is born after about nine months, when the muscles of the uterus contract in a rhythm.\n(ii) It passes glucose and oxygen from the mother to the embryo.\nIt also carries wastes of the embryo into the mother's blood.", "1 Divides to form an embryo | 1 Implantation | 1 Growth and birth | 1 Food and oxygen | 1 Removal of wastes"),
  ],
  cases: [
    caseStudy("Mould on the bread", "Farah leaves a slice of moist bread in a dark corner and an equally big dry slice in another place. After some days the moist bread has a white cottony growth with tiny black dots. The dry bread has none.",
      ["Name the organism that has grown on the bread.", "Rhizopus (bread mould)"],
      ["What do the tiny black dots contain?", "Spores (the dots are sporangia)"],
      ["Where did the growth on the bread come from? Why did it not appear on the dry bread?", "Spores present in the air settled on the bread and grew.\nThey need moisture to grow, which the dry bread did not have.", "1 Spores in the air | 1 Moisture is needed"],
      ["How are the spores protected in bad conditions? Is this way of reproducing sexual or asexual? Give a reason.", "They are covered by thick walls.\nIt is asexual, as only one parent takes part and no gametes are formed.", "1 Thick walls | 1 Asexual, with reason"]),
    caseStudy("The rose grower", "A gardener grows roses by cutting pieces of stem and planting them in moist soil. Every new plant bears flowers of the same colour as the parent. A friend grows peas from seeds and finds small differences among the plants.",
      ["What is the gardener's method of growing roses called?", "Vegetative propagation (by cutting)"],
      ["Name one other method of artificial vegetative propagation.", "Layering (or grafting)"],
      ["Why are all the new rose plants alike, while the pea plants show differences?", "The roses come from one parent and have the same DNA.\nThe peas come from seeds formed by sexual reproduction, where genes combine in new ways.", "1 One parent, same DNA | 1 Sexual reproduction"],
      ["A new disease spreads in the garden. Which group is more likely to be lost completely? Give a reason.", "The roses\nAll have the same genes, so if one cannot resist the disease, none can.", "1 Roses | 1 Reason"]),
  ],
};
