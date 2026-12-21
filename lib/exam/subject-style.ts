/**
 * How questions should look in each subject. CBSE Maths papers ask learners to solve: calculate,
 * prove, find, show that, word problems. They almost never ask "define ..." or "explain ...".
 * Science papers do ask theory, so other subjects keep the general rules.
 */

export function isMathsSubject(subject: string): boolean {
  return /\bmath|ganit/i.test(subject);
}

/** Rules for written (2, 3, 4 mark) chapter test questions in Maths, as CBSE board papers set them. */
export const MATHS_WRITTEN_RULES = `This is a Maths paper, so set it like a CBSE Maths board paper: every question is a problem to solve, not theory.
- Never ask the student to define, explain, describe, list, state a definition or "what is meant by". Don't ask about history, mathematicians or the meaning of words.
- 2 marks: a short problem in one or two steps (find, calculate, simplify, evaluate, solve, check whether, express in a form).
- 3 marks: a problem in two or three steps, a short proof or "show that", or a short word problem.
- 4 marks: a multi-step problem, a proof, a word problem from daily life (shops, travel, fields, sports), or a question with parts (a) and (b) that build on each other.
- Use CBSE Maths exam words: find, calculate, solve, simplify, evaluate, prove, show that, verify, express, factorise, construct the equation.
- Use your own numbers that work out cleanly. Questions in the style of the textbook's examples and exercises are good.
- Students type on a phone, so keep the working typeable: no drawing, and describe any figure in words (for example "In triangle ABC, AB = AC and ...").
- model_answer: the full working a full-marks student would write, step by step, ending with the answer.
- marking_points: give marks for the method steps and the final answer, the way CBSE marking schemes do (for example "Correct formula/identity", "Correct substitution", "Correct simplification", "Correct final answer"). For a proof give marks for each key step and the conclusion. One point per line, with its marks (whole or half marks); the points must add up exactly to the question's marks.`;

/** Extra rules for Maths multiple-choice questions (quick checks and chapter MCQs). */
export const MATHS_MCQ_RULES = `- This is Maths: most questions should make the student work something out (a value, a simplification, a solution, which statement is true for given numbers), like CBSE Maths MCQs. At most one question in five may test a definition or a term.
- Wrong options should be the answers a student gets from a common mistake.`;

/** Extra reason for the AI question check to reject a Maths MCQ. */
export const MATHS_CHECK_RULE = "- It only asks for a definition, a term or a fact about history or mathematicians instead of making the student work something out. (This is Maths: keep at most one definition question per section; reject the rest.)";

/**
 * True when a written Maths question asks for theory (define, explain, describe ...) rather than a
 * problem to solve. Deliberately cautious: "Explain why x is irrational" or "Show that ..." are proofs
 * and are kept; a question with numbers or algebra in it is kept unless it opens with "define".
 */
export function looksLikeTheoryQuestion(prompt: string): boolean {
  const text = prompt.replace(/^\s*(\(?[a-z0-9]\)|\d+\.)\s*/i, "").trim();
  const lower = text.toLowerCase();
  if (/^(define|give the definition|write the definition|state the definition)\b/.test(lower)) return true;
  if (/\bwhat (is|are|do you) (meant|mean|understand) by\b/.test(lower)) return true;
  if (/\b(define|definition of)\b/.test(lower) && !hasMaths(text)) return true;
  const theoryStart =
    /^(explain|describe|state|list|name|mention|write (down |a note|short note)|what (is|are)|who|why do we|why is it|how (is|are|do|does|can)|distinguish|differentiate|compare|discuss|give (two|three|an?|some) (examples?|reasons?|properties|uses|differences))\b/;
  if (theoryStart.test(lower) && !hasMaths(text)) return true;
  return false;
}

/** Numbers, variables in an expression, or maths symbols: a sign that the question asks to solve something. */
function hasMaths(text: string): boolean {
  return (
    /\d/.test(text) ||
    /[=+×÷√π^²³<>≤≥∠△]/.test(text) ||
    /\b[a-z]\s*[-+*/]\s*[a-z0-9]\b/i.test(text) ||
    /\b(find|calculate|solve|simplify|evaluate|prove|show that|verify|factori[sz]e)\b/i.test(text)
  );
}

/** How Maths is written on lesson pages: as symbols a student would write, never spelled out in words. */
export const MATHS_NOTATION_RULE =
  'Write maths with symbols, as a student writes it: x², √6, 3/2, ×, ÷, −, ≠, ≤, π, ∠ABC, △ABC, for example "2x² − 5x + 3 = 0", never in words like "2x squared minus 5x plus 3 equals 0".';

/**
 * How CBSE examiners mark Maths answers, from the board's marking schemes (2026, Mathematics 241
 * and 041): marks for each value point, never a double penalty for one mistake, full marks for any
 * correct method. Used for chapter tests and board-style papers alike.
 */
export const MATHS_MARKING_RULES = `This is Maths, so mark the way CBSE board examiners mark (their marking scheme rules):
- The marking scheme gives value points: steps an examiner looks for. Award each step that is shown and correct, in whole or half marks, even when the final answer is wrong.
- A mistake is penalised only once. If an early slip (say, an arithmetic error) is carried forward and the later steps are right for the wrong number, give the marks for those later steps. Only the step with the slip and the final answer lose marks.
- Any correct method gets full marks, even if it is not the method in the model answer ("Aliter"): award its steps against the value points that match in spirit.
- A correct final answer with no working at all gets only the marks of the final-answer point. A proof without reasons gets only part of each step's marks.
- Use the full scale: don't hold back full marks when the answer deserves them, and give 0 to an answer that is wrong throughout.
- Don't take marks off for presentation, spelling or a missing unit unless the scheme has a point for it.`;

/** Science books (not Social Science or Computer Science). */
export function isScienceSubject(subject: string): boolean {
  return /\bscience|vigyan/i.test(subject) && !/social|computer|political/i.test(subject);
}

/**
 * How CBSE examiners mark Science answers, from the board's 2026 Science (086) marking schemes:
 * value points are guidelines, the student's own correct words and any other correct example
 * count, a mistake is penalised once. Used for Science chapter tests and board-style papers.
 */
export const SCIENCE_MARKING_RULES = `This is Science, so mark the way CBSE board examiners mark (their 2026 marking scheme rules):
- The marking scheme gives value points: ideas an examiner looks for. They are guidelines, not the only answer. The student may use their own words, and any correct answer based on the right idea, a correct newer fact, or "any other suitable example/difference" gets the marks.
- In competency-based questions (applying, a case, an experiment), give the marks when the student shows the right competency, even if the reply is not the one in the scheme.
- Award each point that is there, in whole or half marks. A part-right answer gets part marks.
- A mistake is penalised only once: if a wrong value from an earlier step is used correctly later, give the later marks.
- Numericals: marks for the formula, the substitution and the answer with its unit, as the scheme splits them. A correct answer without working gets only the answer's marks.
- Chemical equations: take off ½ mark for an unbalanced or wrongly balanced equation, unless the scheme says balancing may be ignored.
- Diagrams (in a photo, or described): marks for the diagram and for each correct label as the scheme says; ray diagrams lose ½ mark for missing or wrong arrows on the rays.
- Use the full scale: don't hold back full marks when the answer deserves them, and give 0 to an answer that is wrong throughout.
- Don't take marks off for spelling or grammar.`;
