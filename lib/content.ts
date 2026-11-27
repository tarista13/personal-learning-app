// Build-time content access for server components. Validates once and caches.
import { loadContent, type LoadedContent } from "./load-content";
import type { Course } from "./schema";
import type { Catalog } from "./learning";

let cache: LoadedContent | null = null;

function content(): LoadedContent {
  if (cache) return cache;
  const loaded = loadContent();
  if (loaded.errors.length) {
    const lines = loaded.errors.map((e) => `  ${e.file}: ${e.message}`).join("\n");
    throw new Error(`Content failed validation (run \`npm run validate\`):\n${lines}`);
  }
  cache = loaded;
  return cache;
}

export const getCategories = () => content().categories;
export const getCategory = (id: string) => content().categories.find((c) => c.id === id);
export const getCourses = () => content().courses;
export const getCourse = (id: string) => content().courses.find((c) => c.id === id);

export function getLesson(courseId: string, lessonId: string) {
  const course = getCourse(courseId);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  if (!course || !lesson) return undefined;
  return { course, lesson, category: getCategory(course.category)! };
}

/** Every course/lesson pair, for generateStaticParams. */
export const getAllLessonParams = () =>
  content().courses.flatMap((c) => c.lessons.map((l) => ({ courseId: c.id, lessonId: l.id })));

export type CategoryCourses = {
  /** Ordered paths in this category (e.g. "Building blocks"), courses sorted by `order`. */
  paths: { name: string; courses: Course[] }[];
  /** Courses outside any path; take them in any order. */
  courses: Course[];
};

export function getCategoryCourses(categoryId: string): CategoryCourses {
  const inCategory = content().courses.filter((c) => c.category === categoryId);
  const paths = new Map<string, Course[]>();
  const courses: Course[] = [];
  for (const c of inCategory) {
    if (c.path) paths.set(c.path, [...(paths.get(c.path) ?? []), c]);
    else courses.push(c);
  }
  return {
    paths: [...paths].map(([name, list]) => ({ name, courses: list.sort((a, b) => a.order - b.order) })),
    courses: courses.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
  };
}

export const courseMinutes = (c: Course) => c.lessons.reduce((n, l) => n + l.minutes, 0);

/** A slim copy of all content (no card text) for client components: locking, Continue, Discover, next lesson. */
export const getCatalog = (): Catalog => ({
  categories: content().categories,
  courses: content().courses.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    path: c.path,
    order: c.order,
    lessons: c.lessons.map((l) => ({ id: l.id, title: l.title, minutes: l.minutes, cardIds: l.cards.map((card) => card.id) })),
  })),
});
