import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 5, Life Processes. */
export const ch05: BankChapter = {
  match: /life process/i,
  mcq: [
    mcq("The enzyme in saliva that breaks down starch is", "salivary amylase", "pepsin", "trypsin", "lipase", "Salivary amylase changes starch into a simple sugar."),
    mcq("The oxygen given out during photosynthesis comes from", "water", "carbon dioxide", "glucose", "chlorophyll", "Water molecules are split into hydrogen and oxygen."),
    mcq("The structural and functional unit of the kidney is the", "nephron", "neuron", "alveolus", "villus", "Each kidney has a large number of nephrons that filter the blood."),
    mcq("During vigorous exercise, cramps in the muscles are caused by a build-up of", "lactic acid", "ethanol", "pyruvate", "glucose", "When oxygen is short, pyruvate changes into lactic acid in the muscle cells."),
    mcq("The chamber of the human heart that receives oxygen-rich blood from the lungs is the", "left atrium", "right atrium", "left ventricle", "right ventricle", "Pulmonary veins bring blood from the lungs to the left atrium."),
    mcq("Food is transported in plants through the", "phloem", "xylem", "stomata", "root hairs", "Phloem carries the products of photosynthesis. Xylem carries water and minerals."),
    mcq("Villi in the small intestine help to", "increase the surface area for absorption", "produce bile", "kill germs", "store undigested food", "The many finger-like villi increase the area through which digested food is absorbed."),
    mcq("The opening and closing of stomata is controlled by", "guard cells", "root hairs", "companion cells", "sieve tubes", "Guard cells swell with water to open the pore and shrink to close it."),
    mcq("The breakdown of glucose to pyruvate takes place in the", "cytoplasm", "mitochondria", "nucleus", "chloroplast", "This first step of respiration takes place in the cytoplasm of all cells."),
    mcq("An organism that breaks down food outside its body and then absorbs it is", "bread mould", "Amoeba", "a tapeworm", "a cow", "Fungi such as bread mould, yeast and mushrooms feed in this way."),
  ],
  ar: [
    ar("The walls of the ventricles are thicker than those of the atria.", "The ventricles have to pump blood into various organs.", 0, "Thicker muscular walls let the ventricles push blood with greater force."),
    ar("The rate of breathing in fish is much faster than in land animals.", "The amount of oxygen dissolved in water is much higher than the amount in air.", 2, "Fish breathe faster because water has much less dissolved oxygen than air has, so the reason is false."),
  ],
  two: [
    q("What is the role of hydrochloric acid in the stomach?", "It makes the medium acidic, which helps the enzyme pepsin to act.\nIt also kills germs that enter with the food.", "1 Acidic medium for pepsin | 1 Kills germs"),
    q("Why do ventricles pump blood at high pressure into arteries, and why do veins have valves?", "Blood from the heart must reach all parts of the body, so it leaves under high pressure and arteries have thick elastic walls.\nIn veins the pressure is low, so valves make sure that blood flows only in one direction, towards the heart.", "1 Arteries | 1 Valves in veins"),
    q("Write two differences between aerobic and anaerobic respiration.", "Aerobic respiration needs oxygen; anaerobic does not.\nAerobic gives carbon dioxide, water and much more energy; anaerobic gives ethanol and carbon dioxide (or lactic acid) and less energy.", "1 First difference | 1 Second difference"),
    q("How do plants get rid of their waste products? Write any two ways.", "Oxygen, carbon dioxide and extra water go out through stomata.\nWastes are also stored in leaves that fall off, in vacuoles, or as resins and gums in old xylem, or passed into the soil (any two).", "1 First way | 1 Second way"),
  ],
  three: [
    q("Write the three main events that take place during photosynthesis, and its balanced equation.", "Chlorophyll absorbs light energy.\nLight energy is changed into chemical energy and water molecules split into hydrogen and oxygen.\nCarbon dioxide is reduced to carbohydrates.\n6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O (in sunlight and chlorophyll)", "1½ Three events | 1½ Balanced equation"),
    q("Explain the role of bile juice and pancreatic juice in digestion in the small intestine.", "Bile from the liver makes the acidic food alkaline and breaks large fat globules into small ones (emulsification).\nPancreatic juice has trypsin to digest proteins\nand lipase to break down emulsified fats.", "1½ Two functions of bile | 1½ Enzymes of pancreatic juice"),
    q("What is double circulation? Why is it necessary in human beings?", "Blood passes through the heart twice in each complete round of the body: once to the lungs and back, and once to the rest of the body and back.\nIt keeps oxygen-rich and oxygen-poor blood separate,\nso the body gets enough oxygen for the high energy needed to keep its temperature constant.", "1 Meaning | 1 Keeps the two kinds of blood separate | 1 High energy need"),
    q("How are the alveoli in the lungs suited to the exchange of gases?", "They are very large in number and give a large surface area.\nTheir walls are very thin.\nThey are covered by a dense network of blood capillaries, so gases pass easily between air and blood.", "1 Large surface area | 1 Thin walls | 1 Rich blood supply"),
    q("How do water and minerals move up in a tall plant? Explain the role of transpiration.", "Root cells take up ions actively from the soil, so water moves into the root and is pushed up the xylem (root pressure).\nLoss of water vapour from the leaves (transpiration) creates a suction that pulls water up through the xylem.\nThis transpiration pull is the main force during the day.", "1 Root pressure | 1 Suction due to transpiration | 1 Main force in the day"),
  ],
  five: [
    q("(i) Describe the structure of a nephron.\n(ii) Explain how urine is formed.\n(iii) What decides how much water is reabsorbed?", "(i) A nephron has a cup-shaped Bowman's capsule holding a cluster of capillaries (glomerulus), joined to a long coiled tubule that opens into a collecting duct.\n(ii) Blood is filtered under pressure in the glomerulus into the capsule. As the liquid moves along the tubule, glucose, amino acids, salts and much of the water are reabsorbed. The rest, with urea, is urine.\n(iii) The amount of extra water in the body and the amount of dissolved waste to be passed out.", "2 Structure | 1 Filtration | 1 Reabsorption | 1 What decides the water"),
    q("Describe the path of blood through the human heart, starting from oxygen-poor blood coming from the body. Name the vessels and chambers. What stops the blood from flowing backwards?", "Oxygen-poor blood comes through the vena cava to the right atrium.\nIt goes to the right ventricle, which pumps it through the pulmonary artery to the lungs.\nOxygen-rich blood returns by the pulmonary veins to the left atrium.\nIt goes to the left ventricle, which pumps it through the aorta to the whole body.\nValves between the chambers stop the backward flow.", "1 Right atrium | 1 Right ventricle and pulmonary artery | 1 Pulmonary veins and left atrium | 1 Left ventricle and aorta | 1 Valves"),
    q("(i) Trace the journey of food from the mouth to the large intestine, naming the digestive juice or change at each place.\n(ii) Where is most of the digested food absorbed, and how is this part suited to it?", "(i) Mouth: teeth crush food and saliva digests some starch. Food pipe: moved by peristalsis.\nStomach: gastric juice (acid, pepsin and mucus) begins the digestion of proteins.\nSmall intestine: bile, pancreatic juice and intestinal juice complete digestion.\nLarge intestine: water is absorbed and waste passes out.\n(ii) The small intestine. It is long and has many villi rich in blood vessels, which give a large surface area.", "1 Mouth and food pipe | 1 Stomach | 1 Small intestine | 1 Large intestine | 1 Absorption by villi"),
    q("(i) Show the three ways in which glucose is broken down in living organisms, naming the products and the place.\n(ii) In what form is the energy released stored in the cell?", "Glucose → pyruvate in the cytoplasm. Then:\nIn yeast, without oxygen: ethanol + carbon dioxide + energy\nIn muscle cells, when oxygen is short: lactic acid + energy\nIn mitochondria, with oxygen: carbon dioxide + water + much more energy\n(ii) As ATP", "1 Glucose to pyruvate | 1 In yeast | 1 In muscle cells | 1 In mitochondria | 1 ATP"),
  ],
  cases: [
    caseStudy("A leaf in the dark", "Tara kept a potted plant in a dark room for three days. She then covered a part of one leaf with black paper on both sides and left the plant in sunlight for six hours. She plucked the leaf, removed its green colour with alcohol and put iodine solution on it.",
      ["Why was the plant kept in the dark for three days?", "So that the starch already in the leaves is used up"],
      ["What colour does iodine give with starch?", "Blue-black"],
      ["What will she see on the leaf after adding iodine? What does this show?", "The uncovered part turns blue-black and the covered part does not.\nLight is necessary for photosynthesis.", "1 Observation | 1 Conclusion"],
      ["Why is the leaf boiled in alcohol? Why must the alcohol be heated in a water bath and not directly?", "Alcohol dissolves the chlorophyll, so the colour change can be seen clearly.\nAlcohol catches fire easily.", "1 Removes chlorophyll | 1 Alcohol is inflammable"]),
    caseStudy("When the kidneys fail", "Mr Das has kidney failure. Three times a week his blood is passed through an artificial kidney. In it, blood flows through tubes with a selectively permeable lining, hung in a tank of dialysing fluid.",
      ["What is this process of cleaning the blood called?", "Haemodialysis (dialysis)"],
      ["Name the main nitrogenous waste removed from the blood.", "Urea"],
      ["The dialysing fluid has the same osmotic pressure as blood but no nitrogenous wastes. Why?", "The wastes then pass from the blood into the fluid by diffusion.\nWater and useful substances are not lost from the blood.", "1 Wastes diffuse out | 1 Useful substances are kept"],
      ["Write one way in which an artificial kidney differs from a real one. What can be done to help such a patient for a long time?", "There is no reabsorption in an artificial kidney.\nA healthy kidney from a donor can be transplanted.", "1 No reabsorption | 1 Transplant"]),
  ],
};
