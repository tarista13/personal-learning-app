import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Clock, Layers, Route } from "lucide-react";
import { courseMinutes, getCategory, getCourse, getCourses } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { CourseBody } from "@/components/progress/CourseBody";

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

      <CourseBody courseId={course.id} />
    </div>
  );
}
