import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllLessonParams, getLesson } from "@/lib/content";
import { LessonPlayer } from "@/components/player/LessonPlayer";

// Every lesson is pre-rendered at build time; unknown ids hit notFound() below.
// (`dynamicParams` isn't allowed with Cache Components, which this Next version enables.)
export const generateStaticParams = getAllLessonParams;

export async function generateMetadata(props: PageProps<"/learn/[courseId]/[lessonId]">): Promise<Metadata> {
  const { courseId, lessonId } = await props.params;
  const found = getLesson(courseId, lessonId);
  return { title: found ? `${found.lesson.title} · ${found.course.title}` : "Lesson" };
}

export default async function LessonPage(props: PageProps<"/learn/[courseId]/[lessonId]">) {
  const { courseId, lessonId } = await props.params;
  const found = getLesson(courseId, lessonId);
  if (!found) notFound();
  const { course, lesson, category } = found;

  return (
    <LessonPlayer
      lesson={{
        courseId: course.id,
        courseTitle: course.title,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        minutes: lesson.minutes,
        color: category.color,
        cards: lesson.cards,
      }}
    />
  );
}
