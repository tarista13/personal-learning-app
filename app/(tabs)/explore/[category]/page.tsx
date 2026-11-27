import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { getCategories, getCategory, getCategoryCourses } from "@/lib/content";
import { LucideIcon } from "@/components/LucideIcon";
import { PageHeader } from "@/components/ui/PageHeader";
import { CourseRow } from "@/components/ui/CourseRow";

export const generateStaticParams = () => getCategories().map((c) => ({ category: c.id }));

export async function generateMetadata(props: PageProps<"/explore/[category]">): Promise<Metadata> {
  const { category } = await props.params;
  return { title: getCategory(category)?.title ?? "Explore" };
}

export default async function CategoryPage(props: PageProps<"/explore/[category]">) {
  const { category: categoryId } = await props.params;
  const category = getCategory(categoryId);
  if (!category) notFound();
  const { paths, courses } = getCategoryCourses(category.id);
  const empty = paths.length === 0 && courses.length === 0;

  return (
    <div style={{ "--accent": category.color } as CSSProperties}>
      <PageHeader title={category.title} back={{ href: "/explore", label: "Explore" }}>
        <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-(--accent) text-white">
          <LucideIcon name={category.icon} size={28} />
        </span>
      </PageHeader>

      {empty && (
        <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-neutral-500">
          No courses here yet.
        </p>
      )}

      {paths.map((path) => (
        <section key={path.name} className="mb-8">
          <h2 className="text-lg font-semibold">{path.name}</h2>
          <p className="mb-3 text-sm text-neutral-500">A path: take these in order, each builds on the one before.</p>
          <ol className="relative flex flex-col gap-3">
            {/* The line joining the numbered steps */}
            {path.courses.length > 1 && (
              <span aria-hidden className="absolute top-8 bottom-8 left-[33px] w-0.5 bg-(--accent)/25" />
            )}
            {path.courses.map((course) => (
              <li key={course.id}>
                <CourseRow courseId={course.id} subtitle={course.subtitle} step={course.order} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      {courses.length > 0 && (
        <section>
          {paths.length > 0 && <h2 className="mb-3 text-lg font-semibold">More courses</h2>}
          <ul className="flex flex-col gap-3">
            {courses.map((course) => (
              <li key={course.id}>
                <CourseRow courseId={course.id} subtitle={course.subtitle} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
