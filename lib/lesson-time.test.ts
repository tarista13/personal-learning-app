import { test } from "node:test";
import assert from "node:assert/strict";
import { cardSeconds, estimateMinutes } from "./lesson-time";
import { shuffledOrder } from "../components/cards/shuffle";
import type { Lesson } from "./schema";

test("shuffle: same seed gives the same order, always a real shuffle of every item", () => {
  for (const n of [2, 3, 4, 5]) {
    for (const seed of ["lb-10", "x", "match-1", "another-card"]) {
      const a = shuffledOrder(n, seed);
      assert.deepEqual(a, shuffledOrder(n, seed));
      assert.deepEqual([...a].sort(), Array.from({ length: n }, (_, i) => i));
      assert.ok(a.some((v, i) => v !== i), `unshuffled for n=${n} seed=${seed}`);
    }
  }
});

test("time: words at ~200/min plus exercise time; optional cards count half", () => {
  const body = Array(100).fill("word").join(" ");
  const concept = cardSeconds({ id: "a", type: "concept", headline: "h", body });
  assert.ok(Math.abs(concept - (3 + 101 * 0.3)) < 0.01);
  assert.equal(cardSeconds({ id: "d", type: "deeper", headline: "h", body }), concept / 2);
  const sort = cardSeconds({
    id: "s", type: "sort", prompt: "p", groups: ["A", "B"],
    items: [{ text: "x", group: 0 }, { text: "y", group: 1 }, { text: "z", group: 0 }],
  });
  assert.ok(Math.abs(sort - (3 + 4 * 0.3 + 12)) < 0.01);
  const lesson = { id: "l", title: "t", minutes: 5, cards: Array(10).fill({ id: "c", type: "concept", headline: "h", body }) } as Lesson;
  assert.equal(estimateMinutes(lesson), Math.round((10 * concept) / 6) / 10);
});
