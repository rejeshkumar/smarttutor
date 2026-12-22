import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 4: Describing Motion Around Us */
export const ch04: BankChapter = {
  match: /describing motion|^motion/i,
  mcq: [
    mcq("A boy walks 40 m east and then 30 m west. His displacement is", "10 m east", "70 m east", "10 m west", "70 m west", "Displacement is the net change in position: 40 − 30 = 10 m, towards the east."),
    mcq("Which quantity can be zero for a moving object after it completes one round of a circular track?", "Displacement", "Distance", "Speed", "Time", "The object is back at its starting point, so its net change in position is zero."),
    mcq("A speed of 72 km/h is equal to", "20 m/s", "72 m/s", "7.2 m/s", "259 m/s", "72 × 1000/3600 = 20 m/s."),
    mcq("The slope of a position-time graph gives the", "velocity", "acceleration", "distance", "force", "Slope is change in position divided by time, which is velocity."),
    mcq("The area under a velocity-time graph gives the", "displacement", "acceleration", "speed", "time", "Velocity multiplied by time is displacement, and this is the area under the graph."),
    mcq("A car starts from rest and reaches 15 m/s in 5 s. Its average acceleration is", "3 m/s²", "75 m/s²", "10 m/s²", "0.33 m/s²", "a = (15 − 0)/5 = 3 m/s²."),
    mcq("An object moving in a circle with constant speed has", "changing velocity", "constant velocity", "zero acceleration", "zero speed", "Its direction of motion keeps changing, so its velocity changes."),
    mcq("A position-time graph that is a straight line parallel to the time axis shows an object that is", "at rest", "moving with constant velocity", "speeding up", "slowing down", "The position does not change with time, so the object is at rest."),
    mcq("The SI unit of acceleration is", "m/s²", "m/s", "km/h", "m²/s", "Acceleration is change in velocity (m/s) divided by time (s)."),
    mcq("A cyclist covers 100 m in 20 s and the next 200 m in 30 s along a straight road. The average speed is", "6 m/s", "5 m/s", "6.67 m/s", "5.83 m/s", "Average speed = total distance ÷ total time = 300/50 = 6 m/s."),
  ],
  ar: [
    ar("A scooter whose speedometer reading stays constant may still be accelerating.", "Velocity changes when the direction of motion changes.", 0, "On a curved road the direction changes, so the velocity changes even at constant speed."),
    ar("The distance travelled by an object can be less than the size of its displacement.", "Displacement is the shortest straight-line change in position between two points.", 3, "Distance is always equal to or greater than the size of the displacement, because displacement is the shortest path."),
  ],
  two: [
    q("A student runs from the ground floor to the fourth floor and comes down to the second floor. Each floor is 3 m high. Find the vertical distance travelled and the displacement.", "Distance = 4 × 3 + 2 × 3 = 12 + 6 = 18 m\nDisplacement = 2 × 3 = 6 m upwards", "1 Distance 18 m | 1 Displacement 6 m upwards"),
    q("Give two differences between speed and velocity.", "Speed is distance travelled per unit time, while velocity is displacement per unit time.\nSpeed has no direction, while velocity has a direction.", "1 Definition | 1 Direction"),
    q("A bus moving at 20 m/s stops in 8 s. Find its acceleration. What does the sign show?", "a = (v − u)/t = (0 − 20)/8 = −2.5 m/s²\nThe negative sign shows that the acceleration is opposite to the direction of motion, so the bus slows down.", "1 −2.5 m/s² | 1 Opposite to the motion, slowing down"),
    q("An ant walks once around the edge of a square tile of side 25 cm in 50 s. Find its average speed and average velocity.", "Distance = 4 × 25 = 100 cm, so average speed = 100/50 = 2 cm/s.\nIt returns to its starting point, so displacement is zero and average velocity is zero.", "1 Average speed 2 cm/s | 1 Average velocity zero"),
  ],
  three: [
    q("A car starts from rest and reaches a velocity of 24 m/s in 6 s. Find its acceleration and the distance travelled in this time.", "u = 0, v = 24 m/s, t = 6 s\na = (v − u)/t = 24/6 = 4 m/s²\ns = ut + ½at² = 0 + ½ × 4 × 36 = 72 m", "1 Acceleration 4 m/s² | 1 Correct equation and substitution | 1 Distance 72 m"),
    q("A motorbike moving at 28 m/s stops after travelling 98 m with constant acceleration. Find its acceleration and the time taken to stop.", "v² = u² + 2as\n0 = 28² + 2 × a × 98, so a = −784/196 = −4 m/s²\nv = u + at gives 0 = 28 − 4t, so t = 7 s", "1 Correct equation and substitution | 1 a = −4 m/s² | 1 t = 7 s"),
    q("Describe the position-time graph of an object (i) at rest, (ii) moving with constant velocity, (iii) speeding up along a straight line.", "(i) A straight line parallel to the time axis.\n(ii) A straight line with a constant slope.\n(iii) A curve that becomes steeper with time.", "1 At rest | 1 Constant velocity | 1 Speeding up"),
    q("The minute hand of a clock is 7 cm long. Find the distance travelled and the displacement of its tip in 30 minutes, and in 60 minutes. (Take π = 22/7.)", "In 30 minutes: distance = πr = 22/7 × 7 = 22 cm; displacement = 2r = 14 cm.\nIn 60 minutes: distance = 2πr = 44 cm; displacement = 0.", "1 22 cm in 30 minutes | 1 14 cm in 30 minutes | 1 44 cm and zero in 60 minutes"),
    q("What is uniform circular motion? Is it an accelerated motion? Give one example.", "Motion of an object along a circular path with constant speed is uniform circular motion.\nIt is accelerated, because the direction of the velocity changes at every point.\nExample: the tip of a clock's hand, or a child on a merry-go-round turning steadily.", "1 Meaning | 1 Accelerated, as direction changes | 1 Example"),
  ],
  five: [
    q("A car starts from rest and accelerates uniformly to 20 m/s in 5 s. It then moves at 20 m/s for 10 s, and finally stops in 6 s with uniform acceleration.\n(i) Describe the shape of its velocity-time graph.\n(ii) Use the graph to find the total distance travelled.\n(iii) Find the acceleration in the last part.", "(i) The line rises from 0 to 20 m/s in the first 5 s, stays level at 20 m/s up to 15 s, and falls to 0 at 21 s. The shape is a trapezium.\n(ii) Distance = area under the graph\n= ½ × 5 × 20 + 10 × 20 + ½ × 6 × 20\n= 50 + 200 + 60 = 310 m\n(iii) a = (0 − 20)/6 = −3.3 m/s² (approximately)", "1½ Shape of the graph | ½ Distance is the area under the graph | 1 Three areas 50 m, 200 m and 60 m | 1 Total 310 m | 1 Acceleration −3.3 m/s²"),
    q("A bus is moving at 36 km/h when the driver sees an obstacle 30 m ahead. The driver takes 0.5 s to react and then brakes, which gives a constant acceleration of −2.5 m/s². Will the bus stop in time? Show all your steps.", "u = 36 km/h = 10 m/s\nDistance covered in the reaction time = 10 × 0.5 = 5 m\nWhile braking: v² = u² + 2as gives 0 = 100 − 5s, so s = 20 m\nTotal distance = 5 + 20 = 25 m\n25 m is less than 30 m, so the bus stops 5 m before the obstacle.", "1 10 m/s | 1 5 m in the reaction time | 1½ 20 m while braking | ½ Total 25 m | 1 Stops in time"),
    q("(i) Derive v = u + at from the definition of acceleration.\n(ii) Using a velocity-time graph, obtain s = ut + ½at².", "(i) Acceleration = change in velocity ÷ time, so a = (v − u)/t.\nThen at = v − u, or v = u + at.\n(ii) For constant acceleration the velocity-time graph is a straight line from u to v.\nDisplacement = area under the line = area of the rectangle + area of the triangle\n= u × t + ½ × t × (v − u)\nSince v − u = at, s = ut + ½ × t × at = ut + ½at².", "1 a = (v − u)/t | 1 v = u + at | 1 Displacement as area under the graph | 1 ut + ½t(v − u) | 1 Substitutes v − u = at to get the result"),
    q("Two friends walk from home to a park 600 m away on a straight road. Asha walks at 1.5 m/s without stopping. Bina runs the first 300 m at 3 m/s, rests for 200 s, and walks the rest at 1 m/s.\n(i) Find the time taken by each.\n(ii) Find the average speed of each.\n(iii) Who reached first, if both started together?", "(i) Asha: 600/1.5 = 400 s.\nBina: 300/3 + 200 + 300/1 = 100 + 200 + 300 = 600 s.\n(ii) Asha: 600/400 = 1.5 m/s.\nBina: 600/600 = 1 m/s.\n(iii) Asha reached first, 200 s before Bina.", "1 Asha 400 s | 1½ Bina 600 s | ½ Asha 1.5 m/s | 1 Bina 1 m/s | 1 Asha first"),
  ],
  cases: [
    caseStudy("A metro ride", "A metro train leaves a station from rest. It speeds up uniformly for 20 s until its velocity is 16 m/s, runs at this velocity for 60 s, and then slows down uniformly to stop at the next station in 16 s. The track is straight.",
      ["What is the acceleration of the train during the first 20 s?", "a = 16/20 = 0.8 m/s²"],
      ["What is its acceleration while it runs at a steady velocity?", "Zero, because the velocity does not change."],
      ["Find the distance covered in the first 20 s and in the next 60 s.", "First 20 s: ½ × 20 × 16 = 160 m.\nNext 60 s: 16 × 60 = 960 m.", "1 160 m | 1 960 m"],
      ["Find the acceleration and the distance covered in the last 16 s.", "a = (0 − 16)/16 = −1 m/s²\nDistance = ½ × 16 × 16 = 128 m", "1 −1 m/s² | 1 128 m"]),
    caseStudy("Speed limit ahead", "A truck driver moving at 54 km/h on a straight highway sees a board that shows a speed limit of 40 km/h for trucks. The driver slows down with constant acceleration to 36 km/h in 36 s.",
      ["Write 54 km/h in m/s.", "54 × 1000/3600 = 15 m/s"],
      ["Is the truck within the speed limit after 36 s?", "Yes, because 36 km/h is less than 40 km/h."],
      ["Find the acceleration of the truck.", "u = 15 m/s and v = 36 km/h = 10 m/s\na = (10 − 15)/36 = −5/36 ≈ −0.14 m/s²", "1 Final velocity 10 m/s | 1 a ≈ −0.14 m/s²"],
      ["Find the distance travelled while slowing down.", "Average velocity = (15 + 10)/2 = 12.5 m/s\nDistance = 12.5 × 36 = 450 m", "1 Average velocity 12.5 m/s, or a correct equation | 1 450 m"]),
  ],
};
