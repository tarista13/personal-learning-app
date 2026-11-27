"use client";
import Link from "next/link";
import { CheckCircle2, Circle, CircleDot, Lock, Play, RotateCcw } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { lessonKey } from "@/lib/progress-core";
import { courseResumeTarget, isLocked, previousInPath } from "@/lib/learning";
import { useCatalog } from "./CatalogProvider";

const BUTTON = { start: "Start", continue: "Continue", again: "Start again" } as const;

/** The course page's Start/Continue button and lesson list with checkmarks, from saved progress. */
export function CourseBody({ courseId }: { courseId: string }) {
  const catalog = useCatalog();
  const progress = useProgress();
  const course = catalog.courses.find((c) => c.id === courseId)!;
  const locked = progress ? isLocked(catalog, course, progress) : false;
  const target = progress ? courseResumeTarget(course, progress) : null;
  const prev = previousInPath(catalog, course);

  return (
    <>
      {/* Until progress loads, hold the button's space so nothing jumps. */}
      {!progress ? (
        <div className="mb-8 h-[52px] rounded-2xl bg-neutral-100" />
      ) : locked ? (
        <div className="mb-8 flex items-center gap-3 rounded-2xl bg-neutral-100 p-4 text-[15px] text-neutral-600">
          <Lock size={20} className="shrink-0" aria-hidden />
          <span>
            Finish{" "}
            <Link href={`/course/${prev!.id}`} className="font-semibold text-(--accent) underline-offset-2 active:underline">
              {prev!.title}
            </Link>{" "}
            first. This course builds on it.
          </span>
        </div>
      ) : (
        <Link
          href={`/learn/${course.id}/${target!.lesson.id}`}
          className="mb-8 flex items-center justify-center gap-2 rounded-2xl bg-(--accent) px-5 py-3.5 font-semibold text-white active:scale-[0.98]"
        >
          {target!.mode === "again" ? <RotateCcw size={18} aria-hidden /> : <Play size={18} fill="currentColor" aria-hidden />}
          {BUTTON[target!.mode]}
          {target!.mode === "continue" && <span className="font-normal text-white/80">· {target!.lesson.title}</span>}
        </Link>
      )}

      <h2 className="mb-3 text-lg font-semibold">Lessons</h2>
      <ol className="flex flex-col divide-y divide-neutral-200 rounded-2xl bg-neutral-100">
        {course.lessons.map((lesson, i) => {
          const entry = progress?.lessons[lessonKey(course.id, lesson.id)];
          const status = entry?.completedAt ? "done" : entry?.lastCardId ? "started" : "new";
          const row = (
            <>
              {status === "done" ? (
                <CheckCircle2 size={22} className="shrink-0 text-(--accent)" aria-label="Done" />
              ) : status === "started" ? (
                <CircleDot size={22} className="shrink-0 text-(--accent)" aria-label="In progress" />
              ) : (
                <Circle size={22} className="shrink-0 text-neutral-300" aria-label="Not started" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-neutral-400">Lesson {i + 1}</span>
                <span className="block font-medium">{lesson.title}</span>
              </span>
              <span className="shrink-0 text-sm text-neutral-500 tabular-nums">{lesson.minutes} min</span>
            </>
          );
          return (
            <li key={lesson.id}>
              {locked ? (
                <div className="flex items-center gap-3 px-4 py-3.5 opacity-60">{row}</div>
              ) : (
                <Link href={`/learn/${course.id}/${lesson.id}`} className="flex items-center gap-3 px-4 py-3.5 active:bg-neutral-200/60">
                  {row}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
