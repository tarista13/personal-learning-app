import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { getCategories, getCategoryCourses } from "@/lib/content";
import { LucideIcon } from "@/components/LucideIcon";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Explore" };

export default function ExplorePage() {
  const categories = getCategories();
  return (
    <>
      <PageHeader title="Explore" subtitle="Seven topics. Pick one that sounds good right now." />
      <ul className="grid grid-cols-2 gap-3">
        {categories.map((category) => {
          const { paths, courses } = getCategoryCourses(category.id);
          const count = courses.length + paths.reduce((n, p) => n + p.courses.length, 0);
          return (
            <li key={category.id} style={{ "--accent": category.color } as CSSProperties}>
              <Link
                href={`/explore/${category.id}`}
                className="flex h-full min-h-36 flex-col justify-between rounded-3xl bg-(--accent)/10 p-4 active:scale-[0.98]"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-(--accent) text-white">
                  <LucideIcon name={category.icon} size={22} />
                </span>
                <span>
                  <span className="block leading-snug font-semibold">{category.title}</span>
                  <span className="mt-0.5 block text-sm text-neutral-500">
                    {count === 0 ? "Coming soon" : `${count} ${count === 1 ? "course" : "courses"}`}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
