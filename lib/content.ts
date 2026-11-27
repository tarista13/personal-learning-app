// Build-time content access for server components. Validates once and caches.
import { loadContent, type LoadedContent } from "./load-content";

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
