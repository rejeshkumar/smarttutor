import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 6, Control and Coordination. */
export const ch06: BankChapter = {
  match: /control and co/i,
  mcq: [
    mcq("The gap between two neurons is called a", "synapse", "dendrite", "axon", "cell body", "Chemicals carry the signal across the synapse."),
    mcq("The part of the brain that maintains posture and balance is the", "cerebellum", "cerebrum", "medulla", "hypothalamus", "The cerebellum also makes voluntary actions precise."),
    mcq("The hormone that prepares the body for an emergency is", "adrenaline", "insulin", "thyroxin", "growth hormone", "Adrenaline makes the heart beat faster and sends more blood to the muscles."),
    mcq("The plant hormone that makes the leaves of a plant wilt and checks growth is", "abscisic acid", "auxin", "gibberellin", "cytokinin", "Abscisic acid inhibits growth."),
    mcq("Iodine is needed in our food to make the hormone", "thyroxin", "insulin", "adrenaline", "testosterone", "Without enough iodine the thyroid gland swells, which causes goitre."),
    mcq("The growth of a pollen tube towards an ovule is an example of", "chemotropism", "phototropism", "geotropism", "hydrotropism", "The tube grows in response to chemicals."),
    mcq("In a reflex arc, the signal travels from the receptor to the spinal cord through the", "sensory neuron", "motor neuron", "relay neuron", "effector", "Sensory neurons carry signals from the receptors to the central nervous system."),
    mcq("Which hormone is secreted by the pancreas?", "Insulin", "Oestrogen", "Thyroxin", "Adrenaline", "Insulin controls the level of sugar in the blood."),
    mcq("Cytokinins are found in greatest concentration in", "fruits and seeds", "old leaves", "dry stems", "bark", "They promote cell division, so they are found where cells divide quickly."),
    mcq("Which of these is an involuntary action controlled by the medulla?", "Vomiting", "Riding a bicycle", "Writing a letter", "Talking", "The medulla in the hind-brain controls actions such as blood pressure, salivation and vomiting."),
  ],
  ar: [
    ar("The shoot of a plant bends towards light.", "Auxin moves to the shaded side of the shoot and makes the cells there grow longer.", 0, "The shaded side grows longer than the lit side, so the shoot bends towards light."),
    ar("The movement of the leaves of a touch-me-not plant is a growth movement.", "Cells of the touch-me-not plant change shape by changing the amount of water in them.", 3, "The leaves fold because of a change in water in the cells, not because of growth. The assertion is false."),
  ],
  two: [
    q("What is a reflex action? Give two examples.", "A quick, automatic response to a stimulus without thinking.\nExamples: pulling the hand away from a hot object, blinking when something comes near the eye.", "1 Meaning | 1 Two examples"),
    q("Why are some patients of diabetes given injections of insulin?", "Their pancreas does not make enough insulin, so the sugar level in their blood rises.\nInjected insulin brings the sugar level down.", "1 Not enough insulin | 1 Lowers blood sugar"),
    q("Name the plant hormone that (i) helps the stem to grow, (ii) promotes cell division. Name one more hormone that promotes growth.", "(i) Gibberellin (or auxin)\n(ii) Cytokinin\nThe other is auxin (or gibberellin).", "1 Parts (i) and (ii) | 1 Another growth hormone"),
    q("How are the brain and the spinal cord protected?", "The brain is inside a bony box (skull) and is surrounded by a fluid that absorbs shocks.\nThe spinal cord is protected by the backbone (vertebral column).", "1 Brain | 1 Spinal cord"),
  ],
  three: [
    q("Describe the path of a reflex arc when you touch a very hot plate.", "Heat receptors in the skin detect the heat and a sensory neuron carries the signal to the spinal cord.\nA relay neuron passes it to a motor neuron.\nThe motor neuron carries it to the arm muscle (effector), which contracts and pulls the hand away.", "1 Receptor and sensory neuron | 1 Relay neuron in the spinal cord | 1 Motor neuron and muscle"),
    q("Write three differences between control by nerves and control by hormones in animals.", "Nerve signals are electrical impulses; hormones are chemicals.\nNerve signals are very fast; hormones act more slowly.\nNerve signals reach only certain cells and last a short time; hormones reach all cells through the blood and act longer.", "1 First difference | 1 Second difference | 1 Third difference"),
    q("Explain the structure of a neuron and how a signal travels through it.", "A neuron has a cell body with dendrites, and a long axon that ends in nerve endings.\nDendrites get the information, and a chemical reaction makes an electrical impulse.\nThe impulse goes from the dendrite to the cell body, along the axon to its end, where chemicals are released to cross the synapse.", "1 Parts | 1 Dendrites start the impulse | 1 Path and synapse"),
    q("What is a feedback mechanism? Explain with the control of blood sugar.", "A mechanism by which the amount and timing of a hormone released are controlled by its effect.\nWhen blood sugar rises, cells of the pancreas detect it and make more insulin.\nWhen the sugar level falls, less insulin is made.", "1 Meaning | 1 More insulin when sugar rises | 1 Less insulin when sugar falls"),
    q("What are tropic movements? Give one example each of a positive and a negative tropism.", "Movements of a part of a plant towards or away from a stimulus such as light, gravity, water or chemicals. They depend on growth.\nPositive: the shoot grows towards light, or the root grows with gravity.\nNegative: the shoot grows away from gravity, or the root away from light.", "1 Meaning | 1 Positive | 1 Negative"),
  ],
  five: [
    q("Name the three main parts of the human brain and write their functions. Which part helps you to remember a poem, to walk in a straight line and to keep your blood pressure normal?", "Fore-brain: thinking, memory, hearing, smell and sight\nMid-brain: some involuntary actions and reflexes, such as the change in the size of the pupil\nHind-brain: the cerebellum controls balance and posture; the medulla controls involuntary actions\nPoem: fore-brain (cerebrum). Straight line: cerebellum. Blood pressure: medulla", "1 Fore-brain | ½ Mid-brain | 1 Cerebellum | 1 Medulla | 1½ Three parts matched"),
    q("Name the gland that secretes each hormone and write one function of each: (i) thyroxin, (ii) growth hormone, (iii) insulin, (iv) testosterone, (v) oestrogen.", "(i) Thyroid: controls the metabolism of carbohydrates, proteins and fats\n(ii) Pituitary: controls growth and development of the body\n(iii) Pancreas: controls blood sugar\n(iv) Testes: changes in boys at puberty, formation of sperms\n(v) Ovaries: changes in girls at puberty, menstrual cycle", "1 Thyroxin | 1 Growth hormone | 1 Insulin | 1 Testosterone | 1 Oestrogen"),
    q("(i) How does phototropism take place in a plant shoot? Explain with the role of auxin.\n(ii) Compare the movement of a sensitive plant's leaves with the movement of a shoot towards light.", "(i) Auxin is made at the tip of the shoot. When light falls from one side, auxin moves to the shaded side.\nIt makes the cells there grow longer, so the shoot bends towards light.\n(ii) The sensitive plant's movement is quick, does not depend on growth and has no fixed direction with respect to the touch. It is caused by a change in the water in cells.\nThe shoot's movement is slow, depends on growth and is towards the light.", "1 Auxin made at the tip | 1 Moves to the shaded side | 1 Longer cells, shoot bends | 1 Sensitive plant | 1 Shoot"),
    q("Riya saw a snake and ran. Her heart beat faster and she breathed quickly.\n(i) Name the hormone and the gland responsible.\n(ii) Explain three changes this hormone causes.\n(iii) Why is a chemical signal useful here in addition to nerve signals?", "(i) Adrenaline from the adrenal glands\n(ii) The heart beats faster, so muscles get more oxygen; blood is sent to the skeletal muscles from the skin and digestive system; the breathing rate increases.\n(iii) Nerve impulses reach only the cells connected by nerves, while a hormone in the blood reaches all parts of the body and prepares it for action.", "1 Hormone and gland | 3 Three changes | 1 Reaches all parts"),
  ],
  cases: [
    caseStudy("Growing towards the window", "Imran keeps a pot of bean seedlings inside a box with one small window. After a week all the shoots are bent towards the window. He then lays another potted plant on its side in an open garden for a week. Its shoot turns upwards and its roots turn downwards.",
      ["What is the bending of the shoots towards the window called?", "Positive phototropism"],
      ["Which stimulus makes the roots turn downwards?", "Gravity"],
      ["Which hormone causes the bending of the shoots, and on which side of the shoot does it collect?", "Auxin\nIt collects on the shaded side, away from the window.", "1 Auxin | 1 Shaded side"],
      ["What would you expect if the box had no window at all and was opened after a week? Give a reason.", "The shoots would grow straight up and not bend to one side.\nThere is no light from one side, so auxin spreads evenly.", "1 No bending | 1 Reason"]),
    caseStudy("A goalkeeper's save", "In a football match the goalkeeper sees the ball coming, jumps to the right side and catches it. A moment later, dust enters the goalkeeper's eye and the eye blinks at once.",
      ["Which of the two actions is a reflex action?", "Blinking of the eye"],
      ["Which part of the brain takes the decision to jump?", "The fore-brain (cerebrum)"],
      ["How is the jump kept balanced and accurate? Which part of the brain is responsible?", "The cerebellum in the hind-brain\ncontrols the precision of voluntary actions and the balance of the body.", "1 Cerebellum | 1 Precision and balance"],
      ["Why are reflex actions useful to us?", "They are very quick because the signal does not wait for the thinking part of the brain.\nThey protect the body from harm.", "1 Quick | 1 Protect the body"]),
  ],
};
