import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Course } from "@/lib/schema";
import { ProgressBar } from "./ProgressBar";

// Progress shows 0 until Phase 3 adds saved progress.
export function CourseRow({ course, step }: { course: Course; step?: number }) {
  const lessons = course.lessons.length;
  return (
    <Link
      href={`/course/${course.id}`}
      className="relative flex items-center gap-4 rounded-2xl bg-neutral-100 p-4 active:scale-[0.99]"
    >
      {step !== undefined && (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--accent) text-sm font-semibold text-white">
          {step}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{course.title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-neutral-500">{course.subtitle}</span>
        <span className="mt-3 flex items-center gap-3">
          <ProgressBar done={0} total={lessons} label={`${course.title} progress`} />
          <span className="shrink-0 text-xs text-neutral-500 tabular-nums">
            0/{lessons} {lessons === 1 ? "lesson" : "lessons"}
          </span>
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-neutral-400" aria-hidden />
    </Link>
  );
}
