// Pure progress logic: the shape of the saved data and every rule that changes it.
// No localStorage or React here, so it's easy to test (lib/progress-core.test.ts).
// lib/progress.ts wraps this in a localStorage store.
import { z } from "zod";

export const STORAGE_KEY = "learn-app:v1";

// ---------- Dates (always the phone's local calendar day) ----------

/** "YYYY-MM-DD" in local time. */
export function dayString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayString(new Date(y, m - 1, d + n)); // Date handles month/year rollover and DST
}

// ---------- Saved shape (SPEC.md › Saving progress) ----------

const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const ProgressSchema = z.object({
  version: z.literal(1),
  settings: z.object({ dailyGoalMinutes: z.number().positive().max(240) }).default({ dailyGoalMinutes: 10 }),
  streak: z
    .object({ current: z.number().int().min(0), longest: z.number().int().min(0), lastActiveDate: Day.nullable() })
    .default({ current: 0, longest: 0, lastActiveDate: null }),
  days: z.record(Day, z.object({ minutes: z.number().min(0), cards: z.number().int().min(0) })).default({}),
  /** Keyed "courseId/lessonId". */
  lessons: z
    .record(
      z.string(),
      z.object({
        lastCardId: z.string().nullable(),
        completedAt: z.string().nullable(),
        /** When the lesson was last opened or advanced (ISO). Added beyond the spec, for Continue and Discover. */
        updatedAt: z.string().optional(),
      }),
    )
    .default({}),
  /** Keyed by "courseId/lessonId/cardId". */
  review: z.array(z.object({ card: z.string(), due: Day, intervalDays: z.number().int().positive() })).default([]),
  reflections: z.array(z.object({ card: z.string(), date: Day, text: z.string() })).default([]),
});

export type Progress = z.infer<typeof ProgressSchema>;
export type LessonProgress = Progress["lessons"][string];

export const emptyProgress = (): Progress => ProgressSchema.parse({ version: 1 });

/** Parses saved JSON. Returns null if it's missing or unreadable (the caller decides what to do). */
export function parseProgress(raw: string | null): Progress | null {
  if (!raw) return null;
  try {
    const result = ProgressSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

// ---------- Keys ----------

export const lessonKey = (courseId: string, lessonId: string) => `${courseId}/${lessonId}`;
export const cardKey = (courseId: string, lessonId: string, cardId: string) => `${courseId}/${lessonId}/${cardId}`;

// ---------- Updates (each returns a new object; never mutates) ----------

function bumpDay(p: Progress, day: string, change: { minutes?: number; cards?: number }): Progress["days"] {
  const current = p.days[day] ?? { minutes: 0, cards: 0 };
  return {
    ...p.days,
    [day]: {
      // Two decimals is plenty and keeps the saved JSON tidy.
      minutes: Math.round((current.minutes + (change.minutes ?? 0)) * 100) / 100,
      cards: current.cards + (change.cards ?? 0),
    },
  };
}

/** Remember where you are in a lesson. `countCard` adds to today's card count (first view of a card in a session). */
export function recordCardView(p: Progress, key: string, cardId: string, now: Date, countCard: boolean): Progress {
  const prev = p.lessons[key];
  return {
    ...p,
    lessons: {
      ...p.lessons,
      [key]: { lastCardId: cardId, completedAt: prev?.completedAt ?? null, updatedAt: now.toISOString() },
    },
    days: countCard ? bumpDay(p, dayString(now), { cards: 1 }) : p.days,
  };
}

/** Time spent in the player. */
export function addMinutes(p: Progress, minutes: number, now: Date): Progress {
  if (minutes <= 0) return p;
  return { ...p, days: bumpDay(p, dayString(now), { minutes }) };
}

/** Streak rule: a day counts once you finish a lesson (or, from Phase 5, a review session). */
export function markActiveDay(p: Progress, now: Date): Progress {
  const today = dayString(now);
  const { lastActiveDate, current, longest } = p.streak;
  if (lastActiveDate === today) return p;
  const next = lastActiveDate === addDays(today, -1) ? current + 1 : 1;
  return { ...p, streak: { current: next, longest: Math.max(longest, next), lastActiveDate: today } };
}

/** Finishing a lesson keeps the first completion date and clears the resume point. */
export function completeLesson(p: Progress, key: string, now: Date): Progress {
  const prev = p.lessons[key];
  const withLesson: Progress = {
    ...p,
    lessons: {
      ...p.lessons,
      [key]: { lastCardId: null, completedAt: prev?.completedAt ?? now.toISOString(), updatedAt: now.toISOString() },
    },
  };
  return markActiveDay(withLesson, now);
}

/** A missed quiz question is due tomorrow (SPEC.md › Review spacing). Missing it again resets it to 1 day. */
export function recordQuizMiss(p: Progress, card: string, now: Date): Progress {
  const entry = { card, due: addDays(dayString(now), 1), intervalDays: 1 };
  const rest = p.review.filter((r) => r.card !== card);
  return { ...p, review: [...rest, entry] };
}

// ---------- Reads ----------

/** The streak as it stands today: it's broken if you missed yesterday. */
export function currentStreak(p: Progress, now: Date): number {
  const today = dayString(now);
  const last = p.streak.lastActiveDate;
  return last === today || last === addDays(today, -1) ? p.streak.current : 0;
}

export const minutesToday = (p: Progress, now: Date) => p.days[dayString(now)]?.minutes ?? 0;

export const reviewDueCount = (p: Progress, now: Date) => {
  const today = dayString(now);
  return p.review.filter((r) => r.due <= today).length;
};

export const isLessonDone = (p: Progress, key: string) => !!p.lessons[key]?.completedAt;
