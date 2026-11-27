import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDays, addMinutes, completeLesson, currentStreak, dayString, emptyProgress, minutesToday,
  parseProgress, recordCardView, recordQuizMiss, reviewDueCount,
} from "./progress-core";

// Local-time dates, as on the phone.
const at = (day: string, hour = 12) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, hour);
};

test("dates: local day strings and month/year rollover", () => {
  assert.equal(dayString(at("2026-11-27", 23)), "2026-11-27");
  assert.equal(dayString(at("2026-11-27", 0)), "2026-11-27");
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("streak: consecutive days grow it, a gap resets it, longest is kept", () => {
  let p = emptyProgress();
  p = completeLesson(p, "c/a", at("2026-11-25"));
  p = completeLesson(p, "c/b", at("2026-11-26"));
  p = completeLesson(p, "c/c", at("2026-11-26", 20)); // second lesson same day: no double count
  p = completeLesson(p, "c/d", at("2026-11-27"));
  assert.deepEqual(p.streak, { current: 3, longest: 3, lastActiveDate: "2026-11-27" });

  p = completeLesson(p, "c/e", at("2026-11-30")); // missed two days
  assert.deepEqual(p.streak, { current: 1, longest: 3, lastActiveDate: "2026-11-30" });
});

test("streak shown today: still alive until a full day is missed", () => {
  const p = completeLesson(emptyProgress(), "c/a", at("2026-11-27"));
  assert.equal(currentStreak(p, at("2026-11-27")), 1);
  assert.equal(currentStreak(p, at("2026-11-28", 22)), 1); // haven't done today yet, streak not lost
  assert.equal(currentStreak(p, at("2026-11-29")), 0);
});

test("opening a lesson doesn't count toward the streak", () => {
  const p = recordCardView(emptyProgress(), "c/a", "x-1", at("2026-11-27"), true);
  assert.equal(p.streak.current, 0);
});

test("resume point, completion keeps the first date and clears the resume point", () => {
  let p = recordCardView(emptyProgress(), "c/a", "x-3", at("2026-11-27"), true);
  assert.equal(p.lessons["c/a"].lastCardId, "x-3");
  assert.equal(p.lessons["c/a"].completedAt, null);
  p = completeLesson(p, "c/a", at("2026-11-27", 13));
  const first = p.lessons["c/a"].completedAt;
  assert.ok(first);
  assert.equal(p.lessons["c/a"].lastCardId, null);
  p = recordCardView(p, "c/a", "x-1", at("2026-11-29"), true); // re-reading
  p = completeLesson(p, "c/a", at("2026-11-29", 13));
  assert.equal(p.lessons["c/a"].completedAt, first);
});

test("minutes and cards add up per day", () => {
  let p = addMinutes(emptyProgress(), 1.234, at("2026-11-27"));
  p = addMinutes(p, 2.5, at("2026-11-27"));
  p = addMinutes(p, 0, at("2026-11-27"));
  p = recordCardView(p, "c/a", "x-1", at("2026-11-27"), true);
  p = recordCardView(p, "c/a", "x-1", at("2026-11-27"), false);
  assert.equal(minutesToday(p, at("2026-11-27")), 3.73);
  assert.equal(p.days["2026-11-27"].cards, 1);
  assert.equal(minutesToday(p, at("2026-11-28")), 0);
});

test("a missed quiz question is due tomorrow; missing it again resets to 1 day", () => {
  let p = recordQuizMiss(emptyProgress(), "c/a/q-1", at("2026-11-27"));
  assert.deepEqual(p.review, [{ card: "c/a/q-1", due: "2026-11-28", intervalDays: 1 }]);
  assert.equal(reviewDueCount(p, at("2026-11-27")), 0);
  assert.equal(reviewDueCount(p, at("2026-11-28")), 1);
  p = { ...p, review: [{ card: "c/a/q-1", due: "2026-12-10", intervalDays: 7 }] };
  p = recordQuizMiss(p, "c/a/q-1", at("2026-12-01"));
  assert.deepEqual(p.review, [{ card: "c/a/q-1", due: "2026-12-02", intervalDays: 1 }]);
});

test("parseProgress: accepts the spec's example, fills defaults, rejects junk", () => {
  const spec = {
    version: 1,
    settings: { dailyGoalMinutes: 10 },
    streak: { current: 4, longest: 12, lastActiveDate: "2026-11-27" },
    days: { "2026-11-27": { minutes: 8, cards: 34 } },
    lessons: { "sd-02-scaling-basics/load-balancers": { lastCardId: "lb-4", completedAt: null } },
    review: [{ card: "sd-02-scaling-basics/load-balancers/lb-5", due: "2026-11-30", intervalDays: 3 }],
    reflections: [{ card: "stoicism/dichotomy-of-control/r-1", date: "2026-11-27", text: "..." }],
  };
  assert.equal(parseProgress(JSON.stringify(spec))?.streak.longest, 12);
  assert.equal(parseProgress('{"version":1}')?.settings.dailyGoalMinutes, 10);
  assert.equal(parseProgress("not json"), null);
  assert.equal(parseProgress('{"version":2}'), null);
  assert.equal(parseProgress(null), null);
});
