import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getCategory, getCourses } from "@/lib/content";
import { LucideIcon } from "@/components/LucideIcon";

// Temporary home for Phase 1: lists every lesson. The real Today screen arrives in Phase 3.
export default function Home() {
  const courses = getCourses();
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-[max(env(safe-area-inset-top),1.5rem)] pb-10">
      <h1 className="text-3xl font-bold tracking-tight">Learn</h1>
      <p className="mt-1 text-neutral-500">Pick a lesson to try the player.</p>
      <ul className="mt-6 flex flex-col gap-3">
        {courses.flatMap((course) => {
          const category = getCategory(course.category)!;
          return course.lessons.map((lesson) => (
            <li key={`${course.id}/${lesson.id}`}>
              <Link
                href={`/learn/${course.id}/${lesson.id}`}
                className="flex items-center gap-4 rounded-2xl bg-neutral-100 p-4 active:scale-[0.99]"
              >
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: category.color }}
                >
                  <LucideIcon name={category.icon} size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{lesson.title}</span>
                  <span className="block truncate text-sm text-neutral-500">
                    {course.title} · {lesson.minutes} min
                  </span>
                </span>
                <ChevronRight size={20} className="text-neutral-400" aria-hidden />
              </Link>
            </li>
          ));
        })}
      </ul>
    </main>
  );
}
