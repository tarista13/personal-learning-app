import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Circle, Clock, Layers, Play, Route } from "lucide-react";
import { courseMinutes, getCategory, getCourse, getCourses } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";

export const generateStaticParams = () => getCourses().map((c) => ({ courseId: c.id }));

export async function generateMetadata(props: PageProps<"/course/[courseId]">): Promise<Metadata> {
  const { courseId } = await props.params;
  return { title: getCourse(courseId)?.title ?? "Course" };
}

const LEVEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

export default async function CoursePage(props: PageProps<"/course/[courseId]">) {
  const { courseId } = await props.params;
  const course = getCourse(courseId);
  if (!course) notFound();
  const category = getCategory(course.category)!;
  const first = course.lessons[0];
  // Only prerequisites that have been written yet; a missing one is just a validate warning.
  const buildsOn = course.prerequisites.flatMap((id) => getCourse(id)?.title ?? []);

  return (
    <div style={{ "--accent": category.color } as CSSProperties}>
      <PageHeader title={course.title} subtitle={course.subtitle} back={{ href: `/explore/${category.id}`, label: category.title }}>
        {course.path && (
          <span className="mb-3 flex w-fit items-center gap-1.5 rounded-full bg-(--accent)/10 px-3 py-1 text-xs font-semibold text-(--accent)">
            <Route size={14} aria-hidden /> {course.path} · step {course.order}
          </span>
        )}
      </PageHeader>

      <div className="-mt-2 mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-500">
        <span>{LEVEL[course.level]}</span>
        <span className="inline-flex items-center gap-1">
          <Layers size={14} aria-hidden /> {course.lessons.length} {course.lessons.length === 1 ? "lesson" : "lessons"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock size={14} aria-hidden /> {courseMinutes(course)} min
        </span>
      </div>

      {buildsOn.length > 0 && (
        <p className="mb-6 text-sm text-neutral-500">
          Builds on: <span className="text-neutral-700">{buildsOn.join(", ")}</span>
        </p>
      )}

      {/* Phase 3 turns this into "Continue" when a lesson is in progress. */}
      <Link
        href={`/learn/${course.id}/${first.id}`}
        className="mb-8 flex items-center justify-center gap-2 rounded-2xl bg-(--accent) px-5 py-3.5 font-semibold text-white active:scale-[0.98]"
      >
        <Play size={18} fill="currentColor" aria-hidden /> Start
      </Link>

      <h2 className="mb-3 text-lg font-semibold">Lessons</h2>
      <ol className="flex flex-col divide-y divide-neutral-200 rounded-2xl bg-neutral-100">
        {course.lessons.map((lesson, i) => (
          <li key={lesson.id}>
            <Link href={`/learn/${course.id}/${lesson.id}`} className="flex items-center gap-3 px-4 py-3.5 active:bg-neutral-200/60">
              {/* Becomes a checkmark once progress is saved (Phase 3). */}
              <Circle size={22} className="shrink-0 text-neutral-300" aria-label="Not done yet" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-neutral-400">Lesson {i + 1}</span>
                <span className="block font-medium">{lesson.title}</span>
              </span>
              <span className="shrink-0 text-sm text-neutral-500 tabular-nums">{lesson.minutes} min</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
