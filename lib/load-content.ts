// Reads and validates everything in /content. Used at build time by lib/content.ts
// and by scripts/validate-content.ts. Node-only: never import this from a client component.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { Categories, Course, type Category, type Course as CourseT } from "./schema";

export const CONTENT_DIR = path.join(process.cwd(), "content");

export type ContentProblem = { file: string; message: string };

export type LoadedContent = {
  categories: Category[];
  courses: CourseT[];
  errors: ContentProblem[];
  warnings: ContentProblem[];
};

function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const where = issue.path.length ? issue.path.join(".") : "(root)";
    return `${where}: ${issue.message}`;
  });
}

function readJson(file: string, errors: ContentProblem[]): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    errors.push({ file: rel(file), message: `invalid JSON: ${(e as Error).message}` });
    return undefined;
  }
}

const rel = (file: string) => path.relative(process.cwd(), file);

function listCourseFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((d) => d.isFile() && d.name.endsWith(".json"))
    .map((d) => path.join(d.parentPath, d.name))
    .sort();
}

export function loadContent(): LoadedContent {
  const errors: ContentProblem[] = [];
  const warnings: ContentProblem[] = [];

  const categoriesFile = path.join(CONTENT_DIR, "categories.json");
  let categories: Category[] = [];
  const rawCategories = readJson(categoriesFile, errors);
  if (rawCategories !== undefined) {
    const parsed = Categories.safeParse(rawCategories);
    if (parsed.success) {
      categories = parsed.data;
      const seen = new Set<string>();
      for (const c of categories) {
        if (seen.has(c.id)) errors.push({ file: rel(categoriesFile), message: `duplicate category id "${c.id}"` });
        seen.add(c.id);
      }
    } else {
      for (const m of formatIssues(parsed.error)) errors.push({ file: rel(categoriesFile), message: m });
    }
  }
  const categoryIds = new Set(categories.map((c) => c.id));

  const courses: CourseT[] = [];
  const courseFileById = new Map<string, string>();

  for (const file of listCourseFiles(path.join(CONTENT_DIR, "courses"))) {
    const raw = readJson(file, errors);
    if (raw === undefined) continue;
    const parsed = Course.safeParse(raw);
    if (!parsed.success) {
      for (const m of formatIssues(parsed.error)) errors.push({ file: rel(file), message: m });
      continue;
    }
    const course = parsed.data;

    // File must live at content/courses/<category-id>/<course-id>.json
    const expected = path.join(CONTENT_DIR, "courses", course.category, `${course.id}.json`);
    if (path.resolve(file) !== path.resolve(expected)) {
      errors.push({ file: rel(file), message: `file should be at ${rel(expected)} (category "${course.category}", id "${course.id}")` });
    }
    if (!categoryIds.has(course.category)) {
      errors.push({ file: rel(file), message: `category "${course.category}" is not in content/categories.json` });
    }
    const dup = courseFileById.get(course.id);
    if (dup) {
      errors.push({ file: rel(file), message: `course id "${course.id}" is already used by ${dup}` });
      continue;
    }
    courseFileById.set(course.id, rel(file));
    courses.push(course);
  }

  // Prerequisites that point at courses not written yet are only a warning,
  // so a path can be filled in one course at a time.
  for (const course of courses) {
    for (const pre of course.prerequisites) {
      if (!courseFileById.has(pre)) {
        warnings.push({ file: courseFileById.get(course.id)!, message: `prerequisite "${pre}" doesn't exist yet` });
      }
    }
  }

  courses.sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order);
  return { categories, courses, errors, warnings };
}
