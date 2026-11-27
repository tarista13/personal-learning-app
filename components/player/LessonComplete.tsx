"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, PartyPopper, Target } from "lucide-react";
import type { PlayerLesson } from "./LessonPlayer";
import { useProgress } from "@/lib/progress";
import { currentStreak, minutesToday } from "@/lib/progress-core";
import { isLocked, lessonHref, nextAfter } from "@/lib/learning";
import { useCatalog } from "../progress/CatalogProvider";
import { formatMinutes } from "../progress/format";

export function LessonComplete({
  lesson,
  sessionMinutes,
  onRestart,
}: {
  lesson: PlayerLesson;
  sessionMinutes: number;
  onRestart: () => void;
}) {
  const progress = useProgress();
  const catalog = useCatalog();
  if (!progress) return null;

  const now = new Date();
  const streak = currentStreak(progress, now);
  const today = minutesToday(progress, now);
  const goal = progress.settings.dailyGoalMinutes;
  const next = nextAfter(catalog, lesson.courseId, lesson.lessonId);
  const showNext = next && !isLocked(catalog, next.course, progress);
  const newCourse = next && next.course.id !== lesson.courseId;

  const stats = [
    { icon: Clock, value: formatMinutes(sessionMinutes), label: "this lesson" },
    { icon: Flame, value: `${streak}`, label: "day streak" },
    { icon: Target, value: `${formatMinutes(today, false)}/${goal}`, label: "min today" },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 overflow-y-auto px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 14 }}
        className="flex size-24 items-center justify-center rounded-[1.75rem] bg-(--accent)/12 text-(--accent)"
      >
        <PartyPopper size={48} strokeWidth={1.6} aria-hidden />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="text-xs font-semibold tracking-wider text-(--accent) uppercase">Lesson complete</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance">{lesson.lessonTitle}</h1>
        <p className="mt-1 text-neutral-500">{lesson.courseTitle}</p>
      </motion.div>

      <motion.dl
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid w-full max-w-sm grid-cols-3 gap-2"
      >
        {stats.map(({ icon: Icon, value, label }) => (
          <div key={label} className="flex flex-col items-center gap-1 rounded-2xl bg-neutral-100 px-2 py-3">
            <Icon size={18} className="text-(--accent)" aria-hidden />
            <dd className="text-lg font-bold tabular-nums">{value}</dd>
            <dt className="text-xs text-neutral-500">{label}</dt>
          </div>
        ))}
      </motion.dl>

      {today >= goal && (
        <p className="max-w-xs text-[15px] text-neutral-600">That&apos;s your {goal} minutes for today. You&apos;re done. Nice work.</p>
      )}

      <div className="flex w-full max-w-sm flex-col gap-2">
        {showNext && (
          <Link
            href={lessonHref(next)}
            className="flex items-center gap-3 rounded-2xl border-2 border-neutral-200 p-4 text-left active:scale-[0.99]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                {newCourse ? "Next course" : "Up next"}
              </span>
              <span className="block font-semibold">{newCourse ? next.course.title : next.lesson.title}</span>
              <span className="block text-sm text-neutral-500">
                {newCourse ? next.lesson.title : `${next.lesson.minutes} min`}
              </span>
            </span>
            <ArrowRight size={20} className="text-(--accent)" aria-hidden />
          </Link>
        )}
        <Link href="/" className="rounded-2xl bg-(--accent) px-5 py-3.5 font-semibold text-white active:scale-[0.98]">
          Done
        </Link>
        <button type="button" onClick={onRestart} className="rounded-2xl px-5 py-3 font-medium text-neutral-500">
          Go through it again
        </button>
      </div>
    </div>
  );
}
