// Rough time to go through a lesson, so the `minutes` in each lesson file can be checked.
// Reading speed is ~200 words a minute, plus time to look at visuals and do the exercises.
import type { Card, Lesson, Visual } from "./schema";

const SECONDS_PER_WORD = 0.3; // 200 words a minute
const PER_CARD = 3; // reading the layout, swiping on

const words = (...texts: (string | undefined)[]) =>
  texts.reduce((n, t) => n + (t ? t.trim().split(/\s+/).length : 0), 0);

function visualSeconds(v?: Visual): number {
  if (!v) return 0;
  switch (v.kind) {
    case "diagram":
    case "compare":
    case "steps":
    case "bars":
    case "timeline":
      return 6;
    default:
      return 2;
  }
}

export function cardSeconds(card: Card): number {
  const read = (...texts: (string | undefined)[]) => words(...texts) * SECONDS_PER_WORD;
  switch (card.type) {
    case "intro":
    case "concept":
    case "example":
      return PER_CARD + read(card.headline, card.body) + visualSeconds(card.visual);
    case "deeper": // optional, so count it at half
      return (PER_CARD + read(card.headline, card.body) + visualSeconds(card.visual)) / 2;
    case "quiz":
      return PER_CARD + read(card.question, ...card.options, card.explanation) + 8;
    case "reflect":
      return PER_CARD + read(card.prompt) + 45;
    case "recap":
      return PER_CARD + read(...card.points);
    case "match":
      return PER_CARD + read(card.prompt, ...card.pairs.flatMap((p) => [p.left, p.right])) + 5 * card.pairs.length;
    case "sort":
      return PER_CARD + read(card.prompt, ...card.items.map((i) => i.text)) + 4 * card.items.length;
    case "scenario": {
      // You read the situation, all choices, and usually a couple of outcomes.
      const outcomes = card.choices.map((c) => words(c.outcome)).sort((a, b) => b - a);
      return PER_CARD + read(card.situation, card.prompt, ...card.choices.map((c) => c.text)) + (outcomes[0] + (outcomes[1] ?? 0)) * SECONDS_PER_WORD + 10;
    }
  }
}

/** Estimated minutes for a lesson, to one decimal. */
export const estimateMinutes = (lesson: Lesson) =>
  Math.round(lesson.cards.reduce((s, c) => s + cardSeconds(c), 0) / 6) / 10;
