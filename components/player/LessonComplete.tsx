"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { Clock, PartyPopper } from "lucide-react";
import type { PlayerLesson } from "./LessonPlayer";

// Phase 1: a simple finish screen. Phase 3 adds real minutes, the streak and the next lesson.
export function LessonComplete({ lesson, onRestart }: { lesson: PlayerLesson; onRestart: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 14 }}
        className="flex size-28 items-center justify-center rounded-[2rem] bg-(--accent)/12 text-(--accent)"
      >
        <PartyPopper size={56} strokeWidth={1.6} aria-hidden />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="text-xs font-semibold tracking-wider text-(--accent) uppercase">Lesson complete</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{lesson.lessonTitle}</h1>
        <p className="mt-1 text-neutral-500">{lesson.courseTitle}</p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-600">
          <Clock size={14} aria-hidden /> About {lesson.minutes} min
        </p>
      </motion.div>
      <div className="flex w-full max-w-xs flex-col gap-2">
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
