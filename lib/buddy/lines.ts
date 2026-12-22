import type { BuddyStyle } from "./style";

// What Tara says around the app. These are written lines, not AI, so the buddy keeps cheering
// even when the AI is busy or out of credit. Hinglish and Malayalam mix are written in English
// letters, the way students text each other.

export type BuddyMood = "happy" | "cheer" | "think" | "oops" | "sleepy" | "wave";

type Lines = Record<BuddyStyle, string[]>;

const HOME_NEW: Lines = {
  english: ["Hi {name}! I'm Tara, your study buddy. Let's start with one short page today."],
  hinglish: ["Hi {name}! Main Tara hoon, tumhara study buddy. Chalo, aaj ek chhote page se shuru karte hain."],
  manglish: ["Hi {name}! Njan Tara, ninte study buddy. Innu oru cheriya page vechu thudangam."],
};

const HOME_DONE_TODAY: Lines = {
  english: [
    "Nice, {name}! Today counts and your streak is safe. One more page?",
    "You showed up today, {name}. That's how toppers are made.",
  ],
  hinglish: [
    "Wah {name}! Aaj ka kaam ho gaya, streak safe hai. Ek page aur?",
    "Aaj bhi padhai ki, {name}. Toppers aise hi bante hain.",
  ],
  manglish: [
    "Adipoli, {name}! Innathe pani kazhinju, streak safe aanu. Oru page koodi nokkiyalo?",
    "Innum padichu, {name}. Toppers angane aanu undakunnathu.",
  ],
};

const HOME_ALL_DONE: Lines = {
  english: ["All done for today, {name}! See you tomorrow."],
  hinglish: ["Aaj ka sab ho gaya, {name}! Kal milte hain."],
  manglish: ["Innathe ellam kazhinju, {name}! Naale kaanam."],
};

const HOME_STREAK_DAYS: Lines = {
  english: ["{streak} days in a row, {name}! You're on fire."],
  hinglish: ["{streak} din lagatar, {name}! Ekdum fire ho tum."],
  manglish: ["{streak} divasam continuous, {name}! Polichu!"],
};

const HOME_STREAK_WAITING: Lines = {
  english: [
    "{name}, your {streak}-day streak is waiting. One page today keeps it going.",
    "Hey {name}! Just a few minutes today and your {streak}-day streak lives on.",
  ],
  hinglish: [
    "{name}, tumhara {streak}-day streak wait kar raha hai. Aaj bas ek page, aur streak bach jayega.",
    "Hey {name}! Aaj sirf kuch minute, aur {streak}-day streak chalta rahega.",
  ],
  manglish: [
    "{name}, ninte {streak}-day streak wait cheyyunnu. Innu oru page mathi, streak pokilla.",
    "Hey {name}! Innu kurachu minute mathi, {streak}-day streak continue aakum.",
  ],
};

const HOME_COMEBACK: Lines = {
  english: ["Welcome back, {name}! Let's pick up where you left off.", "Good to see you, {name}! Ready for a quick page?"],
  hinglish: ["Welcome back, {name}! Chalo wahin se shuru karte hain jahan chhoda tha.", "Achha laga tumhe dekh ke, {name}! Ek quick page ho jaye?"],
  manglish: ["Welcome back, {name}! Nirthiya idathu ninnu thudangam.", "Kandathil santhosham, {name}! Oru quick page nokkam?"],
};

const QUIZ_PERFECT: Lines = {
  english: ["All right! You nailed every one.", "Full marks! Your brain is warmed up."],
  hinglish: ["Sab sahi! Kya baat hai!", "Full marks! Dimaag ekdum fresh hai."],
  manglish: ["Ellam correct! Polichu!", "Full marks! Adipoli!"],
};

const QUIZ_PASSED: Lines = {
  english: ["Nice work! On to the next section.", "You've got this. The next section is open."],
  hinglish: ["Badhiya! Next section khul gaya.", "Bahut achhe! Ab agla section."],
  manglish: ["Kollam! Next section open aayi.", "Nannayi! Ini next section."],
};

const QUIZ_NOT_YET: Lines = {
  english: ["No worries, mistakes help you learn. Let's look at it once more.", "Almost! One more read and you'll get it."],
  hinglish: ["Koi baat nahi, galti se hi seekhte hain. Ek baar aur dekhte hain.", "Bas thoda sa aur! Ek baar padh lo, ho jayega."],
  manglish: ["Saramilla, thettu cheythale padikkoo. Onnu koodi nokkam.", "Ethaandu aayi! Onnu koodi vaayichal sheriyakum."],
};

const CHALLENGE_RIGHT: Lines = {
  english: ["Quick and correct! See you tomorrow for the next one."],
  hinglish: ["Fast aur sahi! Kal phir milte hain."],
  manglish: ["Speed-um correct-um! Naale kaanam."],
};

const CHALLENGE_MISSED: Lines = {
  english: ["Good try! Tomorrow's question is a fresh chance."],
  hinglish: ["Achhi koshish! Kal naya sawaal, naya chance."],
  manglish: ["Nalla try! Naale puthiya question, puthiya chance."],
};

const CHAT_WELCOME: Lines = {
  english: ["Stuck on something? Ask me anything about this page."],
  hinglish: ["Kuch samajh nahi aaya? Is page ke baare mein kuch bhi poocho."],
  manglish: ["Enthenkilum manassilayille? Ee page-ine kurichu enthum chodikku."],
};

const CHAT_THINKING: Lines = {
  english: ["Hmm, let me think…"],
  hinglish: ["Hmm, soch rahi hoon…"],
  manglish: ["Hmm, onnu aalochikkatte…"],
};

const PHRASES = {
  homeNew: HOME_NEW,
  homeDoneToday: HOME_DONE_TODAY,
  homeAllDone: HOME_ALL_DONE,
  homeStreakDays: HOME_STREAK_DAYS,
  homeStreakWaiting: HOME_STREAK_WAITING,
  homeComeback: HOME_COMEBACK,
  quizPerfect: QUIZ_PERFECT,
  quizPassed: QUIZ_PASSED,
  quizNotYet: QUIZ_NOT_YET,
  challengeRight: CHALLENGE_RIGHT,
  challengeMissed: CHALLENGE_MISSED,
  chatWelcome: CHAT_WELCOME,
  chatThinking: CHAT_THINKING,
} satisfies Record<string, Lines>;

export type BuddyMoment = keyof typeof PHRASES;

/** Small stable hash, so the same seed (e.g. today's date) always picks the same line. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * One of Tara's lines for a moment, in the learner's style. `seed` picks between variants and
 * stays the same through a render (use the date or an attempt id) so the line doesn't flicker.
 */
export function buddyLine(
  moment: BuddyMoment,
  style: BuddyStyle,
  vars: { name?: string; streak?: number } = {},
  seed = "",
): string {
  const options = PHRASES[moment][style];
  const line = options[hash(`${moment}:${seed}`) % options.length];
  return line
    .replaceAll("{name}", vars.name?.trim() || "friend")
    .replaceAll("{streak}", String(vars.streak ?? 0));
}

/** What Tara says on Home, from the learner's streak and XP. */
export function homeGreeting(
  style: BuddyStyle,
  m: { streak: number; todayActive: boolean; xp: number } | null,
  name: string,
  day: string,
  allDone = false,
): { text: string; mood: BuddyMood } {
  const firstName = name.trim().split(/\s+/)[0] ?? name;
  const vars = { name: firstName, streak: m?.streak ?? 0 };
  if (allDone) return { text: buddyLine("homeAllDone", style, vars, day), mood: "cheer" };
  if (!m || m.xp === 0) return { text: buddyLine("homeNew", style, vars, day), mood: "wave" };
  if (m.todayActive) {
    // From 3 days on, every other day Tara counts the streak out loud.
    const moment = m.streak >= 3 && hash(day) % 2 === 0 ? "homeStreakDays" : "homeDoneToday";
    return { text: buddyLine(moment, style, vars, day), mood: "cheer" };
  }
  if (m.streak > 0) return { text: buddyLine("homeStreakWaiting", style, vars, day), mood: "happy" };
  return { text: buddyLine("homeComeback", style, vars, day), mood: "wave" };
}

/** Tara's line and mood after a quick check. */
export function quizReaction(style: BuddyStyle, r: { score: number; total: number; passed: boolean }, seed: string) {
  if (r.passed && r.score === r.total) return { text: buddyLine("quizPerfect", style, {}, seed), mood: "cheer" as const };
  if (r.passed) return { text: buddyLine("quizPassed", style, {}, seed), mood: "happy" as const };
  return { text: buddyLine("quizNotYet", style, {}, seed), mood: "oops" as const };
}
