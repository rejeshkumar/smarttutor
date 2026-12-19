// Which lesson page best teaches a quick-check question: the page in its section whose words
// overlap most with the question, its right answer and its explanation. Quick-check questions
// are linked to a section, not a page, so the result screen uses this to say "reread this page".
// Pure, so it is unit-tested.

export type TeachingPage = { id: string; title: string; text: string };

const STOP = new Set(
  "about above after again also because been before being below between both does doing done down during each from further have having here into itself just more most much only other over same should some such than that their them then there these they this those through under until very what when where which while with would your".split(
    " ",
  ),
);

function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((w) => w.length > 3 && !STOP.has(w))
    .map((w) => (w.length > 5 && w.endsWith("s") ? w.slice(0, -1) : w));
}

/** How well a page teaches a question: 2 for each of its words in the page title, 1 in the text. */
export function teachingScore(question: string, page: TeachingPage): number {
  const title = new Set(words(page.title));
  const body = new Set(words(page.text));
  let score = 0;
  for (const w of new Set(words(question))) {
    if (title.has(w)) score += 2;
    if (body.has(w)) score += 1;
  }
  return score;
}

export function pickTeachingPage(question: string, pages: TeachingPage[]): string | null {
  if (pages.length === 0) return null;
  let best = pages[0];
  let bestScore = 0;
  for (const page of pages) {
    const score = teachingScore(question, page);
    if (score > bestScore) {
      best = page;
      bestScore = score;
    }
  }
  return best.id;
}
