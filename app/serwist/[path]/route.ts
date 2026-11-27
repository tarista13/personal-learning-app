// Builds and serves the service worker (/serwist/sw.js) at build time.
import { randomUUID } from "node:crypto";
import { cacheLife } from "next/cache";
import { createSerwistRoute } from "@serwist/turbopack";
import { getAllLessonParams, getCategories, getCourses } from "@/lib/content";

// Serwist precaches build assets (JS, CSS, public/) on its own; pages are added here so every
// lesson opens offline, even ones you've never visited. A new revision per build makes phones
// fetch fresh pages after each deploy (old HTML would point at JS files that no longer exist).
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? randomUUID();
const pages = [
  "/",
  "/explore",
  "/review",
  "/review/session",
  "/progress",
  "/~offline",
  ...getCategories().map((c) => `/explore/${c.id}`),
  ...getCourses().map((c) => `/course/${c.id}`),
  ...getAllLessonParams().map((p) => `/learn/${p.courseId}/${p.lessonId}`),
];

const route = createSerwistRoute({
  swSrc: "app/sw.ts",
  useNativeEsbuild: true,
  additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
});

// Serwist's GET reads build files and runs esbuild, which Cache Components treats as
// request-time work, so on its own the route would be built on demand on the server
// (where the build's static files aren't available to list). Wrapping it in `use cache`
// prerenders sw.js at build time. The long lifetime stops it being rebuilt on the server
// later; every deploy builds it fresh. (Serwist's `dynamic`, `dynamicParams` and
// `revalidate` exports aren't allowed with Cache Components, so they're left out.)
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

async function build(path: string) {
  "use cache";
  cacheLife({ stale: 300, revalidate: TEN_YEARS, expire: TEN_YEARS + 1 });
  const res = await route.GET(new Request(`http://localhost/serwist/${path}`), { params: Promise.resolve({ path }) });
  return { status: res.status, body: await res.text(), headers: [...res.headers.entries()] };
}

export const { generateStaticParams } = route;

export async function GET(_req: Request, ctx: RouteContext<"/serwist/[path]">) {
  const { path } = await ctx.params;
  const { status, body, headers } = await build(path);
  return new Response(body, { status, headers });
}
