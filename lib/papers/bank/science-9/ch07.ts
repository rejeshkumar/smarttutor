import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 7: Work, Energy, and Simple Machines */
export const ch07: BankChapter = {
  match: /^work\b|simple machine/i,
  mcq: [
    mcq("A force of 50 N moves a box 4 m in the direction of the force. The work done is", "200 J", "12.5 J", "54 J", "46 J", "W = F × s = 50 × 4 = 200 J."),
    mcq("In which case is no work done by the person on the object?", "Holding a heavy bag still", "Lifting a bucket", "Pushing a cart forward", "Pulling a drawer open", "The bag has no displacement, so no work is done on it."),
    mcq("If the speed of an object is doubled, its kinetic energy becomes", "four times", "double", "half", "eight times", "Kinetic energy is ½mv², so it depends on the square of the speed."),
    mcq("The SI unit of power is the", "watt", "joule", "newton", "metre", "1 watt is 1 joule of work done in 1 second."),
    mcq("The potential energy of a 5 kg object raised to a height of 6 m is (g = 10 m/s²)", "300 J", "30 J", "150 J", "11 J", "Potential energy = mgh = 5 × 10 × 6 = 300 J."),
    mcq("A machine does 6000 J of work in 1 minute. Its power is", "100 W", "6000 W", "360,000 W", "10 W", "P = W/t = 6000/60 = 100 W."),
    mcq("A simple machine cannot", "reduce the total work to be done", "change the direction of a force", "change the size of the force needed", "make a task easier", "A smaller force has to act through a larger distance, so the work is not reduced."),
    mcq("When a ball thrown straight up reaches its highest point,", "its kinetic energy is zero", "its potential energy is zero", "the force on it is zero", "its acceleration is zero", "It is at rest for an instant, but gravity still acts on it."),
    mcq("A stretched rubber band has", "potential energy", "kinetic energy", "sound energy", "no energy", "Energy is stored in it because its shape has been changed."),
    mcq("The work done by friction on a sliding box is", "negative", "positive", "always zero", "equal to its weight", "Friction acts opposite to the displacement, so the work it does is negative."),
  ],
  ar: [
    ar("It is easier to roll a drum up a longer sloping plank than up a shorter, steeper one to the same height.", "A longer inclined plane needs a smaller force.", 0, "For the same height and work, the force needed is smaller when the distance is greater."),
    ar("The kinetic energy of a freely falling stone decreases as it falls.", "The potential energy of a stone decreases as its height decreases.", 3, "The potential energy lost changes into kinetic energy, so the kinetic energy increases as the stone falls."),
  ],
  two: [
    q("When is the work done by a force (i) zero, (ii) negative? Give one example of each.", "(i) Zero when there is no displacement (or the force is at right angles to it), for example pushing a rigid wall.\n(ii) Negative when the force acts opposite to the displacement, for example friction on a sliding box.", "1 Zero, with example | 1 Negative, with example"),
    q("A car of mass 1000 kg is moving at 20 m/s. Find its kinetic energy.", "KE = ½mv² = ½ × 1000 × 20²\n= 2,00,000 J (200 kJ)", "1 Formula and substitution | 1 2,00,000 J"),
    q("State the law of conservation of mechanical energy. When does it hold?", "The sum of the kinetic and potential energy of an object stays constant as it moves.\nIt holds when friction and air resistance can be ignored (only gravity does work).", "1 Kinetic + potential energy is constant | 1 No friction or air resistance"),
    q("A child weighing 200 N sits 2 m from the fulcrum of a seesaw. Where must an adult weighing 400 N sit to balance it?", "For balance: load × load arm = effort × effort arm\n200 × 2 = 400 × d, so d = 1 m from the fulcrum on the other side.", "1 Correct relation | 1 1 m, on the other side"),
  ],
  three: [
    q("A student of mass 50 kg climbs to the top of a building 72.5 m high. (g = 10 m/s²)\n(i) Find the gain in potential energy.\n(ii) How would it change if the student went up in a lift? What does this show?", "(i) mgh = 50 × 10 × 72.5 = 36,250 J\n(ii) It would be the same, 36,250 J.\nThe gain in potential energy depends only on the change in height and not on the path.", "1½ 36,250 J | ½ Same in the lift | 1 Depends on height and not on path"),
    q("A stone of mass 2 kg falls from a height of 20 m. Find (i) its potential energy at the top, (ii) its speed just before it hits the ground. (g = 10 m/s²; ignore air resistance)", "(i) PE = mgh = 2 × 10 × 20 = 400 J\n(ii) KE at the bottom = 400 J\n½ × 2 × v² = 400, so v² = 400 and v = 20 m/s", "1 400 J | 1 PE at the top = KE at the bottom | 1 20 m/s"),
    q("Name the energy change in each: (i) a glowing electric bulb, (ii) photosynthesis, (iii) water falling from a dam to turn a turbine.", "(i) Electrical energy to light and heat energy\n(ii) Light energy to chemical energy\n(iii) Potential energy to kinetic energy (of the water and then the turbine)", "1 Bulb | 1 Photosynthesis | 1 Falling water"),
    q("A pump lifts 300 kg of water to a height of 10 m in 1 minute. Find the work done and the power of the pump. (g = 10 m/s²)", "W = mgh = 300 × 10 × 10 = 30,000 J\nP = W/t = 30,000/60 = 500 W", "1½ Work 30,000 J | ½ P = W/t | 1 Power 500 W"),
    q("What is a lever? Name its three parts and give one everyday example. How can a lever help to lift a heavy load with a small effort?", "A lever is a rigid bar that can turn about a fixed point.\nIts parts are the fulcrum, the effort arm and the load arm (or fulcrum, load and effort). Example: a crowbar, a seesaw or a pair of scissors.\nA small effort can lift a heavy load when the effort arm is longer than the load arm.", "1 Meaning | 1 Parts and example | 1 Longer effort arm"),
  ],
  five: [
    q("(i) State the work-energy theorem.\n(ii) Starting from v² = u² + 2as and F = ma, show that the work done on an object at rest is ½mv².\n(iii) Find the work needed to increase the speed of a 1000 kg car from 10 m/s to 20 m/s.", "(i) The work done on an object is equal to the change in its energy.\n(ii) From rest, u = 0, so v² = 2as and s = v²/(2a).\nW = F × s = ma × v²/(2a) = ½mv²\n(iii) W = ½m(v² − u²) = ½ × 1000 × (400 − 100) = 1,50,000 J", "1 Statement | 1 s = v²/(2a) | 1 W = ½mv² | 1 Correct substitution | 1 1,50,000 J"),
    q("A coconut of mass 1.5 kg falls from a height of 10 m on to wet sand. (g = 10 m/s²; ignore air resistance)\n(i) Find its potential energy at the top.\n(ii) Find its speed just before it touches the sand.\n(iii) The sand exerts an average force of 3000 N. Find the depth of the dent, taking all this energy as used in making it.", "(i) PE = 1.5 × 10 × 10 = 150 J\n(ii) ½ × 1.5 × v² = 150, so v² = 200 and v ≈ 14.1 m/s\n(iii) F × d = 150, so d = 150/3000 = 0.05 m = 5 cm", "1 150 J | 1 Energy equation | 1 14.1 m/s | 1 F × d = energy | 1 0.05 m or 5 cm"),
    q("A load of 600 N is to be raised to a platform 1.5 m high.\n(i) Find the work done if it is lifted straight up.\n(ii) A smooth sloping plank 4.5 m long is used. Find the force needed along the plank.\n(iii) How does the plank help, though the work is the same?\n(iv) Why is the force needed in practice larger than your answer?", "(i) W = 600 × 1.5 = 900 J\n(ii) F × 4.5 = 900, so F = 200 N\n(iii) A smaller force (200 N in place of 600 N) is enough, as it acts through a longer distance.\n(iv) Friction between the load and the plank also has to be overcome.", "1 900 J | 1½ 200 N | 1 Smaller force over a longer distance | 1½ Friction must be overcome"),
    q("A ball of mass 2 kg is thrown straight up at 20 m/s. (g = 10 m/s²)\n(i) Find its kinetic energy at the start.\n(ii) How high would it rise if there were no air resistance?\n(iii) It actually rises only 19 m. Find the energy lost to air resistance.\n(iv) What is the sign of the work done by gravity while the ball rises and while it falls?", "(i) KE = ½ × 2 × 20² = 400 J\n(ii) mgh = 400, so h = 400/20 = 20 m\n(iii) PE at 19 m = 2 × 10 × 19 = 380 J; energy lost = 400 − 380 = 20 J\n(iv) Negative while rising, positive while falling.", "1 400 J | 1 20 m | 1½ 20 J lost | 1½ Negative while rising, positive while falling"),
  ],
  cases: [
    caseStudy("The playground slide", "A child of mass 30 kg climbs to the top of a slide 2 m high and slides down. At the bottom the child's speed is 5 m/s. Take g = 10 m/s².",
      ["What is the child's gain in potential energy on climbing up?", "mgh = 30 × 10 × 2 = 600 J"],
      ["What is the child's kinetic energy at the bottom?", "½ × 30 × 5² = 375 J"],
      ["How much energy was used up against friction? What did it change into?", "Energy lost = 600 − 375 = 225 J\nIt changed mainly into heat (the slide and the clothes get slightly warm).", "1 225 J | 1 Heat"],
      ["What would the speed at the bottom be if there were no friction? Give your answer to one decimal place.", "½ × 30 × v² = 600, so v² = 40\nv ≈ 6.3 m/s", "1 Energy equation, v² = 40 | 1 6.3 m/s"]),
    caseStudy("Lifting at a building site", "Workers lift bags of cement, each weighing 500 N, to a floor 6 m above the ground. Raju carries a bag up the stairs in 60 s. Another worker uses a single fixed pulley and pulls the rope down with a force of 500 N, lifting a bag in 30 s. Ignore friction and the weight of the rope.",
      ["How much work is done on one bag?", "500 × 6 = 3000 J"],
      ["What does a single fixed pulley change, the size or the direction of the force?", "The direction of the force."],
      ["Compare the power used on the bag in the two cases.", "Raju: 3000/60 = 50 W\nPulley: 3000/30 = 100 W, which is double.", "1 50 W | 1 100 W, double"],
      ["If the pulley needs the same force as the weight of the bag, why do workers still find it easier?", "They can pull downwards and use their own body weight.\nThey do not have to carry their own bodies up the stairs with the bag.", "1 Pulling down is easier | 1 No need to climb with the load"]),
  ],
};
