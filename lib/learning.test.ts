import { test } from "node:test";
import assert from "node:assert/strict";
import { completeLesson, emptyProgress, recordCardView, type Progress } from "./progress-core";
import { continueItem, courseResumeTarget, discoverPicks, isLocked, nextAfter, type Catalog, type CatalogCourse } from "./learning";

const lesson = (id: string) => ({ id, title: id, minutes: 5, cardIds: [`${id}-1`, `${id}-2`, `${id}-3`] });
const course = (id: string, category: string, order: number, lessons: string[], path?: string): CatalogCourse => ({
  id, title: id, category, order, path, lessons: lessons.map(lesson),
});
const cat = (id: string) => ({ id, title: id, icon: "cpu", color: "#000000" });

const catalog: Catalog = {
  categories: [cat("sd"), cat("phil"), cat("fin"), cat("empty")],
  courses: [
    // sd-01 not written yet; sd-02 and sd-03 exist
    course("sd-02", "sd", 2, ["a", "b"], "Blocks"),
    course("sd-03", "sd", 3, ["c"], "Blocks"),
    course("stoic", "phil", 1, ["s1", "s2"]),
    course("money", "fin", 1, ["m1"]),
  ],
};
const [sd02, sd03] = catalog.courses;
const t = (h: number) => new Date(2026, 10, 27, h);
const done = (p: Progress, key: string, h: number) => completeLesson(p, key, t(h));

test("locking: a missing earlier step doesn't block; the previous course must be finished", () => {
  let p = emptyProgress();
  assert.equal(isLocked(catalog, sd02, p), false);
  assert.equal(isLocked(catalog, sd03, p), true);
  p = done(p, "sd-02/a", 9);
  assert.equal(isLocked(catalog, sd03, p), true);
  p = done(p, "sd-02/b", 10);
  assert.equal(isLocked(catalog, sd03, p), false);
});

test("next lesson: within the course, then the next course in the path, else none", () => {
  assert.equal(nextAfter(catalog, "sd-02", "a")?.lesson.id, "b");
  assert.equal(nextAfter(catalog, "sd-02", "b")?.course.id, "sd-03");
  assert.equal(nextAfter(catalog, "sd-03", "c"), null);
  assert.equal(nextAfter(catalog, "stoic", "s2"), null);
});

test("course button: start, continue mid-lesson, continue to next lesson, again", () => {
  let p = emptyProgress();
  assert.deepEqual(courseResumeTarget(sd02, p), { lesson: sd02.lessons[0], mode: "start" });
  p = recordCardView(p, "sd-02/a", "a-2", t(9), true);
  assert.equal(courseResumeTarget(sd02, p).mode, "continue");
  p = done(p, "sd-02/a", 10);
  assert.deepEqual(courseResumeTarget(sd02, p), { lesson: sd02.lessons[1], mode: "continue" });
  p = done(p, "sd-02/b", 11);
  assert.equal(courseResumeTarget(sd02, p).mode, "again");
});

test("continue: most recent unfinished lesson with its card position", () => {
  let p = emptyProgress();
  assert.equal(continueItem(catalog, p), null);
  p = recordCardView(p, "stoic/s1", "s1-2", t(9), true);
  p = recordCardView(p, "sd-02/a", "a-3", t(10), true);
  const c = continueItem(catalog, p);
  assert.equal(c?.lesson.id, "a");
  assert.equal(c?.cardIndex, 2);
  assert.equal(c?.kind, "resume");
});

test("continue: after finishing, suggests the next lesson in that course or path", () => {
  let p = done(emptyProgress(), "sd-02/a", 9);
  assert.equal(continueItem(catalog, p)?.lesson.id, "b");
  p = done(p, "sd-02/b", 10);
  assert.equal(continueItem(catalog, p)?.course.id, "sd-03"); // unlocked now
  p = done(p, "sd-03/c", 11);
  assert.equal(continueItem(catalog, p), null); // path finished
});

test("discover: unopened categories first, skips the excluded one and finished/empty ones", () => {
  let p = emptyProgress();
  assert.deepEqual(discoverPicks(catalog, p).map((r) => r.course.id), ["sd-02", "stoic"]);
  p = recordCardView(p, "sd-02/a", "a-1", t(9), true);
  p = recordCardView(p, "stoic/s1", "s1-1", t(10), true);
  // money never opened, then sd (9:00) before stoic (10:00)
  assert.deepEqual(discoverPicks(catalog, p, undefined, 3).map((r) => r.course.id), ["money", "sd-02", "stoic"]);
  assert.deepEqual(discoverPicks(catalog, p, "sd").map((r) => r.course.id), ["money", "stoic"]);
  p = done(p, "money/m1", 11);
  assert.deepEqual(discoverPicks(catalog, p, "sd").map((r) => r.course.id), ["stoic"]);
});
