"use client";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { courseProgress, isLocked } from "@/lib/learning";
import { useCatalog } from "../progress/CatalogProvider";
import { ProgressBar } from "./ProgressBar";

/** A course in a category list: progress bar, and a lock if it's a path step you haven't reached. */
export function CourseRow({ courseId, subtitle, step }: { courseId: string; subtitle: string; step?: number }) {
  const catalog = useCatalog();
  const progress = useProgress();
  const course = catalog.courses.find((c) => c.id === courseId)!;
  const { done, total, complete } = progress ? courseProgress(course, progress) : { done: 0, total: course.lessons.length, complete: false };
  const locked = progress ? isLocked(catalog, course, progress) : false;

  return (
    <Link
      href={`/course/${course.id}`}
      className={`relative flex items-center gap-4 rounded-2xl bg-neutral-100 p-4 active:scale-[0.99] ${locked ? "opacity-60" : ""}`}
    >
      {step !== undefined && (
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            locked ? "bg-neutral-300 text-neutral-600" : "bg-(--accent) text-white"
          }`}
        >
          {locked ? <Lock size={15} aria-label="Locked" /> : step}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold">{course.title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-neutral-500">{subtitle}</span>
        <span className="mt-3 flex items-center gap-3">
          <ProgressBar done={done} total={total} label={`${course.title} progress`} />
          <span className="shrink-0 text-xs text-neutral-500 tabular-nums">
            {complete ? "Done" : `${done}/${total} ${total === 1 ? "lesson" : "lessons"}`}
          </span>
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-neutral-400" aria-hidden />
    </Link>
  );
}
