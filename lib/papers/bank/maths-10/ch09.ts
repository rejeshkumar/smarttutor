import { ar, caseStudy, mcq, q, type BankChapter } from "../define";

/** Chapter 9, Some Applications of Trigonometry. */
export const ch09: BankChapter = {
  match: /application.*trigonometry|height.*distance/i,
  stretch: { mcq: [8, 10], ar: [2], two: [5], three: [4, 5], five: [3] },
  mcq: [
    mcq("A tower is 20 m high. The angle of elevation of its top from a point 20 m from its foot is", "45°", "30°", "60°", "90°", "tan θ = 20/20 = 1, so θ = 45°."),
    mcq("A ladder leaning on a wall makes 60° with the ground. Its foot is 2.5 m from the wall. The length of the ladder is", "5 m", "2.5√3 m", "5/√3 m", "1.25 m", "cos 60° = 2.5/L gives L = 5 m."),
    mcq("The shadow of a pole is √3 times its height. The angle of elevation of the Sun is", "30°", "60°", "45°", "15°", "tan θ = h/(√3h) = 1/√3, so θ = 30°."),
    mcq("From a point 30 m from the foot of a tower, the angle of elevation of the top is 30°. The height of the tower is", "10√3 m", "30√3 m", "15 m", "10 m", "h = 30 tan 30° = 30/√3 = 10√3 m."),
    mcq("A kite is flying at a height of 60 m. Its string makes 60° with the ground. The length of the string, without slack, is", "40√3 m", "60√3 m", "120 m", "30√3 m", "sin 60° = 60/L gives L = 120/√3 = 40√3 m."),
    mcq("From the top of a 75 m high lighthouse, the angle of depression of a ship is 30°. The distance of the ship from its foot is", "75√3 m", "25√3 m", "75 m", "150 m", "tan 30° = 75/d gives d = 75√3 m."),
    mcq("As the Sun rises higher in the morning, the shadow of a pole", "becomes shorter", "becomes longer", "stays the same", "first becomes longer and then stays the same", "Shadow = h/tan θ, and tan θ increases as the angle of elevation increases."),
    mcq("The angles of elevation of the top of a tower from two points 4 m and 9 m from its base, on the same line, add up to 90°. The height of the tower is", "6 m", "6.5 m", "13 m", "36 m", "△s are similar: h/4 = 9/h, so h² = 36 and h = 6 m."),
    mcq("The line drawn from the eye of an observer to the point being viewed is the", "line of sight", "horizontal line", "angle of elevation", "vertical line", "This is the definition of the line of sight."),
    mcq("The shadow of a tower is 40 m longer when the Sun's altitude is 30° than when it is 60°. The height of the tower is", "20√3 m", "20 m", "40√3 m", "40 m", "h√3 − h/√3 = 40, so 2h/√3 = 40 and h = 20√3 m."),
  ],
  ar: [
    ar("When the Sun's angle of elevation is 45°, the shadow of a vertical pole is as long as the pole.", "tan 45° = 1.", 0, "Height ÷ shadow = tan 45° = 1, so the two lengths are equal."),
    ar("If an observer walks towards a tower, the angle of elevation of its top becomes larger.", "The angle of elevation is the angle between the line of sight and the vertical.", 2, "tan θ = height ÷ distance, so θ becomes larger as the distance becomes smaller. The angle of elevation is measured from the horizontal, so the reason is false."),
  ],
  two: [
    q("A rope 20 m long is stretched from the top of a vertical pole to the ground, making 30° with the ground. Find the height of the pole.", "sin 30° = h/20\nh = 10 m", "1 Correct ratio | 1 10 m"),
    q("A tree breaks in a storm and the broken part bends so that its top touches the ground, making 30° with it, 8 m from the foot of the tree. Find the height of the standing part of the tree.", "tan 30° = h/8\nh = 8/√3 = 8√3/3 m", "1 Correct ratio | 1 8√3/3 m"),
    q("The angle of depression of a car parked on the road from the top of a 150 m tower is 30°. Find the distance of the car from the foot of the tower.", "tan 30° = 150/d\nd = 150√3 m", "1 Correct ratio | 1 150√3 m"),
    q("A slide in a park is 1.5 m high and makes 30° with the ground. Find the length of the slide.", "sin 30° = 1.5/L\nL = 3 m", "1 Correct ratio | 1 3 m"),
    q("An observer 1.5 m tall is 28.5 m away from a chimney. The angle of elevation of its top from the observer's eyes is 45°. Find the height of the chimney.", "Height above eye level = 28.5 tan 45° = 28.5 m\nHeight of chimney = 28.5 + 1.5 = 30 m", "1 28.5 m | 1 30 m"),
  ],
  three: [
    q("A tree breaks in a storm. The broken part bends so that the top touches the ground at 30° to it. The foot of the tree is 9 m from the point where the top touches the ground. Find the height of the tree before it broke.", "Standing part = 9 tan 30° = 3√3 m\nBroken part = 9/cos 30° = 18/√3 = 6√3 m\nHeight = 3√3 + 6√3 = 9√3 m", "1 3√3 m | 1 6√3 m | 1 9√3 m"),
    q("From a point on the ground, the angles of elevation of the bottom and the top of a tower fixed on a 20 m high building are 45° and 60°. Find the height of the tower.", "Distance d = 20 m, as tan 45° = 20/d\n(20 + h)/20 = tan 60° = √3\nh = 20(√3 − 1) m", "1 d = 20 m | 1 (20 + h)/20 = √3 | 1 20(√3 − 1) m"),
    q("Two poles of equal height stand opposite each other on the two sides of an 80 m wide road. From a point between them on the road, the angles of elevation of their tops are 60° and 30°. Find the height of the poles.", "Let the point be x m from the pole with angle 60°.\nh = x√3 and h = (80 − x)/√3\n3x = 80 − x, so x = 20\nh = 20√3 m", "1 Two equations | 1 x = 20 | 1 20√3 m"),
    q("A boy 1.5 m tall is standing at some distance from a 30 m high building. The angle of elevation from his eyes to the top of the building increases from 30° to 60° as he walks towards it. Find the distance he walked.", "Height above his eyes = 28.5 m\nFirst distance = 28.5√3 m; second distance = 28.5/√3 = 9.5√3 m\nDistance walked = 28.5√3 − 9.5√3 = 19√3 m", "1 28.5 m | 1 28.5√3 m and 9.5√3 m | 1 19√3 m"),
    q("From the top of a 7 m high building, the angle of elevation of the top of a cable tower is 60° and the angle of depression of its foot is 45°. Find the height of the tower.", "Distance = 7 m, as tan 45° = 7/d\nHeight above the building = 7 tan 60° = 7√3 m\nHeight of tower = 7 + 7√3 = 7(√3 + 1) m", "1 d = 7 m | 1 7√3 m | 1 7(√3 + 1) m"),
  ],
  five: [
    q("The angles of depression of the top and the bottom of an 8 m tall building from the top of a taller building are 30° and 45°. Find the height of the taller building and the distance between the two buildings.", "Let the height be h m and the distance d m.\ntan 45° = h/d, so d = h\ntan 30° = (h − 8)/d, so h = √3(h − 8)\nh(√3 − 1) = 8√3\nh = 8√3/(√3 − 1) = 4√3(√3 + 1) = 4(3 + √3) m\nDistance = 4(3 + √3) m", "1 Labelled figure or clear set-up | 1 d = h | 1 h = √3(h − 8) | 1 4(3 + √3) m | 1 Same distance"),
    q("A statue 1.6 m tall stands on a pedestal. From a point on the ground, the angle of elevation of the top of the statue is 60° and of the top of the pedestal is 45°. Find the height of the pedestal. (Use √3 = 1.73)", "Let the pedestal be h m high and the point d m away.\ntan 45° = h/d, so d = h\ntan 60° = (h + 1.6)/h, so √3h = h + 1.6\nh = 1.6/(√3 − 1) = 0.8(√3 + 1)\n= 0.8 × 2.73 = 2.18 m (approx.)", "1 Labelled figure or clear set-up | 1 d = h | 1 √3h = h + 1.6 | 1 0.8(√3 + 1) | 1 2.18 m"),
    q("A straight highway leads to the foot of a tower. A man at the top sees a car at an angle of depression of 30°, moving towards the tower at a uniform speed. Six seconds later the angle of depression is 60°. Find the time the car takes from this point to reach the foot of the tower. If the tower is 60√3 m high, find the speed of the car.", "Let the height be h, the second distance x and the distance covered in 6 seconds y.\nh = x√3 and h = (x + y)/√3\n3x = x + y, so y = 2x\n2x takes 6 seconds, so x takes 3 seconds.\nIf h = 60√3, x = 60 m, so the speed = 60/3 = 20 m/s", "1 h = x√3 | 1 h = (x + y)/√3 | 1 y = 2x | 1 3 seconds | 1 20 m/s"),
  ],
  cases: [
    caseStudy("The lighthouse", "A lighthouse stands on a cliff so that its lamp is 60 m above sea level. The keeper sees two boats, P and Q, on the same side of the lighthouse and in line with it. The angles of depression of P and Q are 60° and 30°.",
      ["Which boat is nearer to the lighthouse?", "P"],
      ["What is the angle of elevation of the lamp from boat Q?", "30°"],
      ["Find the distance of boat P from the foot of the cliff.", "tan 60° = 60/d\nd = 60/√3 = 20√3 m", "1 Correct ratio | 1 20√3 m"],
      ["If P is 20√3 m from the foot of the cliff, find the distance between the two boats.", "Q is 60/tan 30° = 60√3 m away.\nDistance = 60√3 − 20√3 = 40√3 m", "1 60√3 m | 1 40√3 m"]),
    caseStudy("The mobile tower", "A mobile tower is held upright by two wires fixed to its top. The first wire makes an angle of 60° with the ground and is fixed 10 m from the foot of the tower. The second wire makes an angle of 45° with the ground on the other side.",
      ["Which ratio connects the height of the tower with the distance 10 m and the angle 60°?", "tan 60° = height/10"],
      ["Find the length of the first wire.", "10/cos 60° = 20 m"],
      ["Find the height of the tower and the distance of the second wire's end from its foot.", "Height = 10√3 m\nWith 45°, distance = height = 10√3 m", "1 Height 10√3 m | 1 Distance 10√3 m"],
      ["If the tower is 10√3 m high, find the length of the second wire.", "sin 45° = 10√3/L\nL = 10√3 × √2 = 10√6 m", "1 Correct ratio | 1 10√6 m"]),
  ],
};
