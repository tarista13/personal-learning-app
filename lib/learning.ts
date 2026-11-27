// Questions that combine content with saved progress: is this course locked, what should
// Continue resume, what to Discover, what comes next. Pure functions, safe on the client.
// The catalog is a slim copy of the content (no card text) built by getCatalog() in lib/content.ts.
import type { Category } from "./schema";
import { isLessonDone, lessonKey, type Progress } from "./progress-core";

export type CatalogLesson = { id: string; title: string; minutes: number; cardIds: string[] };
export type CatalogCourse = {
  id: string;
  title: string;
  category: string;
  path?: string;
  order: number;
  lessons: CatalogLesson[];
};
export type Catalog = { categories: Category[]; courses: CatalogCourse[] };

export type LessonRef = { course: CatalogCourse; lesson: CatalogLesson };

export const lessonHref = (r: LessonRef) => `/learn/${r.course.id}/${r.lesson.id}`;

export function findLesson(catalog: Catalog, courseId: string, lessonId: string): LessonRef | null {
  const course = catalog.courses.find((c) => c.id === courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  return course && lesson ? { course, lesson } : null;
}

// ---------- Courses ----------

export function courseProgress(course: CatalogCourse, p: Progress) {
  const done = course.lessons.filter((l) => isLessonDone(p, lessonKey(course.id, l.id))).length;
  return { done, total: course.lessons.length, complete: done === course.lessons.length };
}

/** The course just before this one in its path, if it exists yet. */
export function previousInPath(catalog: Catalog, course: CatalogCourse): CatalogCourse | null {
  if (!course.path) return null;
  const earlier = catalog.courses
    .filter((c) => c.path === course.path && c.order < course.order)
    .sort((a, b) => b.order - a.order);
  return earlier[0] ?? null;
}

/**
 * Path courses unlock in order: locked until the course before it is finished.
 * A step that hasn't been written yet doesn't block the next one.
 */
export function isLocked(catalog: Catalog, course: CatalogCourse, p: Progress): boolean {
  const prev = previousInPath(catalog, course);
  return !!prev && !courseProgress(prev, p).complete;
}

/** Where "Start/Continue" on a course goes: the lesson in progress, else the first unfinished one, else the first. */
export function courseResumeTarget(course: CatalogCourse, p: Progress): { lesson: CatalogLesson; mode: "start" | "continue" | "again" } {
  const entries = course.lessons.map((l) => ({ l, e: p.lessons[lessonKey(course.id, l.id)] }));
  const inProgress = entries
    .filter(({ e }) => e?.lastCardId && !e.completedAt)
    .sort((a, b) => (b.e?.updatedAt ?? "").localeCompare(a.e?.updatedAt ?? ""))[0];
  if (inProgress) return { lesson: inProgress.l, mode: "continue" };
  const firstUndone = entries.find(({ e }) => !e?.completedAt);
  if (firstUndone) return { lesson: firstUndone.l, mode: entries.some(({ e }) => e?.completedAt) ? "continue" : "start" };
  return { lesson: course.lessons[0], mode: "again" };
}

// ---------- What comes next ----------

/** After finishing a lesson: the next lesson in the course, else the first lesson of the next course in the path. */
export function nextAfter(catalog: Catalog, courseId: string, lessonId: string): LessonRef | null {
  const course = catalog.courses.find((c) => c.id === courseId);
  if (!course) return null;
  const i = course.lessons.findIndex((l) => l.id === lessonId);
  if (i >= 0 && i < course.lessons.length - 1) return { course, lesson: course.lessons[i + 1] };
  if (!course.path) return null;
  const nextCourse = catalog.courses
    .filter((c) => c.path === course.path && c.order > course.order)
    .sort((a, b) => a.order - b.order)[0];
  return nextCourse ? { course: nextCourse, lesson: nextCourse.lessons[0] } : null;
}

export type ContinueItem = LessonRef & { cardIndex: number; kind: "resume" | "next" };

/**
 * The Today screen's Continue card: the lesson you stopped partway through most recently.
 * If there isn't one, the next lesson in whatever you were doing last (if it's unlocked).
 */
export function continueItem(catalog: Catalog, p: Progress): ContinueItem | null {
  const recent = Object.entries(p.lessons)
    .map(([key, e]) => {
      const [courseId, lessonId] = key.split("/");
      const ref = findLesson(catalog, courseId, lessonId);
      return ref ? { ...ref, e } : null;
    })
    .filter((x) => x !== null)
    .sort((a, b) => (b.e.updatedAt ?? "").localeCompare(a.e.updatedAt ?? ""));

  const inProgress = recent.find((r) => r.e.lastCardId && !r.e.completedAt);
  if (inProgress) {
    const cardIndex = Math.max(0, inProgress.lesson.cardIds.indexOf(inProgress.e.lastCardId!));
    return { course: inProgress.course, lesson: inProgress.lesson, cardIndex, kind: "resume" };
  }

  const last = recent[0];
  if (!last) return null;
  // The first unfinished lesson in that course, or the next course in its path.
  const undone = last.course.lessons.find((l) => !isLessonDone(p, lessonKey(last.course.id, l.id)));
  const next: LessonRef | null = undone
    ? { course: last.course, lesson: undone }
    : nextAfter(catalog, last.course.id, last.course.lessons.at(-1)!.id);
  if (!next || isLessonDone(p, lessonKey(next.course.id, next.lesson.id)) || isLocked(catalog, next.course, p)) return null;
  return { ...next, cardIndex: 0, kind: "next" };
}

/** The lesson to suggest from a category: the first unfinished lesson of its first available course. */
function suggestionFor(catalog: Catalog, categoryId: string, p: Progress): LessonRef | null {
  const courses = catalog.courses
    .filter((c) => c.category === categoryId && !isLocked(catalog, c, p))
    // Path courses in step order first, then the rest.
    .sort((a, b) => Number(!a.path) - Number(!b.path) || a.order - b.order);
  for (const course of courses) {
    const lesson = course.lessons.find((l) => !isLessonDone(p, lessonKey(course.id, l.id)));
    if (lesson) return { course, lesson };
  }
  return null;
}

/**
 * Discover: up to `count` lessons from categories you haven't opened lately
 * (never-opened categories first, then the longest ago), skipping `excludeCategory`.
 */
export function discoverPicks(catalog: Catalog, p: Progress, excludeCategory?: string, count = 2): LessonRef[] {
  const courseCategory = new Map(catalog.courses.map((c) => [c.id, c.category]));
  const lastOpened = new Map<string, string>();
  for (const [key, e] of Object.entries(p.lessons)) {
    const category = courseCategory.get(key.split("/")[0]);
    if (!category || !e.updatedAt) continue;
    if ((lastOpened.get(category) ?? "") < e.updatedAt) lastOpened.set(category, e.updatedAt);
  }

  return catalog.categories
    .filter((c) => c.id !== excludeCategory)
    .map((c, i) => ({ id: c.id, i, opened: lastOpened.get(c.id) ?? "" }))
    .sort((a, b) => a.opened.localeCompare(b.opened) || a.i - b.i)
    .map((c) => suggestionFor(catalog, c.id, p))
    .filter((r) => r !== null)
    .slice(0, count);
}
