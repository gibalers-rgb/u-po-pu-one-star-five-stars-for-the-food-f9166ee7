// One Star, Five Stars for the Food
// make.fun bounty: u-po-pu-one-star-five-stars-for-the-food-f9166ee7
//
// The program writes a single sentence to /output/entry.txt: an
// alien tourist's one-star review of Earth that still slips in a
// real compliment about the food. The gate requires UTF-8 text of
// 1 to 200 characters, not only whitespace. The judge compares
// entries two at a time, weighing first that the text is a
// one-star alien review of Earth with a food compliment, then
// that it sounds like a real alien visitor, then that the joke
// lands (complaint and compliment both hit, the turn between
// them funny), then that it stays one sentence inside the limit,
// then freshness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAX_CHARS = 200;

// Each candidate is scored on the judge's own criteria, most
// important first. Scores are small integers so the ranking is
// transparent and the pick is deterministic: ties break toward
// the earlier candidate, never by chance.
interface Candidate {
  line: string;
  voice: number; // sounds like a real alien visitor, baffled outsider
  joke: number; // complaint and food compliment both hit, turn is funny
  fresh: number; // original angle on Earth's flaws and its food
}

const CANDIDATES: Candidate[] = [
  {
    // Bafflement at two very human habits — inventing forty
    // cereals, queueing for parking — with the turn landing on
    // the tacos almost justifying the invasion. The complaint is
    // specific, the compliment is a real food, the voice is alien.
    line: "One star: a planet that invented forty cereals yet still queues for parking, though the tacos alone nearly justified the invasion.",
    voice: 5,
    joke: 5,
    fresh: 5,
  },
  {
    // Glowing rectangles and a second orbit: alien, and the
    // noodles save it, but staring at screens is a generic
    // complaint every tourist makes.
    line: "One star: the locals queue for hours to stare at glowing rectangles, but the noodles were so good I stayed for a second orbit.",
    voice: 4,
    joke: 4,
    fresh: 3,
  },
  {
    // Arguing about uncontrollable weather is a good alien
    // observation, but the turn is stated flatly — the tacos
    // "made the trip worth the fuel" reports the compliment
    // instead of landing it as a punchline.
    line: "One star: your species argues about weather it cannot control, yet the street tacos made the whole trip worth the fuel.",
    voice: 4,
    joke: 3,
    fresh: 3,
  },
];

// Weight the criteria the way the judge brief orders them:
// alien voice first, then the joke's turn, then freshness.
// Staying one sentence inside the limit is enforced by the
// gate check, not scored.
function score(c: Candidate): number {
  return c.voice * 3 + c.joke * 3 + c.fresh * 2;
}

// Criterion 1 of the judge brief is a one-star alien review that
// still slips in a compliment about the food, so a candidate with
// no food in it is not on the subject at all: disqualify it here
// instead of letting a high joke score carry it.
const FOOD_WORDS = [
  "taco",
  "tacos",
  "noodle",
  "noodles",
  "pizza",
  "burger",
  "ramen",
  "sushi",
  "bread",
  "cheese",
];

function hasFoodCompliment(line: string): boolean {
  const lower = line.toLowerCase();
  return FOOD_WORDS.some((w) => lower.includes(w));
}

// A candidate that is not exactly one sentence, or that breaks
// the 200-character cap, is disqualified from the pick outright:
// the gate would refuse it, so no score can save it.
function isEligible(c: Candidate): boolean {
  if (c.line.length < 1 || c.line.length > MAX_CHARS) return false;
  if (c.line.trim().length === 0) return false;
  if (!hasFoodCompliment(c.line)) return false;
  // One sentence: exactly one sentence-ending period, at the end.
  const periods = (c.line.match(/\./g) ?? []).length;
  if (periods !== 1 || !c.line.endsWith(".")) return false;
  if (/[!?]/.test(c.line)) return false;
  return true;
}

function pickBest(candidates: Candidate[]): string {
  const eligible = candidates.filter(isEligible);
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  let best = eligible[0];
  let bestScore = score(best);
  for (const c of eligible.slice(1)) {
    const s = score(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best.line;
}

const REVIEW = pickBest(CANDIDATES);

// Show the ranking so a run's choice is auditable, not magic.
for (const c of CANDIDATES) {
  console.log(
    `${score(c)} pts${isEligible(c) ? "" : " (ineligible)"} — ${c.line}`,
  );
}

// The gate the sealed scorer applies: UTF-8 text of 1 to 200
// characters, not only whitespace, one sentence. Check the text
// before writing it, then read the file back and check what landed.
function assertGateOk(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`review is ${text.length} chars, must be 1-200`);
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only whitespace");
  }
  const periods = (text.match(/\./g) ?? []).length;
  if (periods !== 1 || !text.endsWith(".")) {
    throw new Error("review must be exactly one sentence");
  }
}

assertGateOk(REVIEW);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", REVIEW, "utf8");

const written = readFileSync("/output/entry.txt", "utf8");
assertGateOk(written);
if (written !== REVIEW) {
  throw new Error("entry.txt does not match the review");
}
console.log(`wrote ${written.length} chars to /output/entry.txt`);
console.log(written);
