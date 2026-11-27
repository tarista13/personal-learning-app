@AGENTS.md

# Personal Learning App

The full plan is in **[SPEC.md](./SPEC.md)**. Read it at the start of every session. It covers the goals, stack, content format, screens, progress model and the five build phases.

## Current phase

**Phases 1–3 done** (lesson player; browsing and tab bar; saved progress, Today screen, Lesson complete, path locking). Next up: Phase 4 (on your phone: manifest, icon, service worker, deploy).

Already in place for Phase 5: missed quiz questions are added to `review` (due tomorrow), and Today shows the due count. The Review session, the Progress screen, settings and reflections still need building.

## Rules

- Build one phase at a time. Finish and test a phase before starting the next, then tick its boxes in SPEC.md and update "Current phase" above.
- **Never rename a course, lesson or card id once it's been used.** Saved progress points at those ids.
- Content lives in `content/` as JSON and is validated by `lib/schema.ts`. Add new card or visual kinds to the schema first.
- Before calling work done, run `npm run validate`, `npm test`, `npm run lint` and `npm run build`. `prebuild` also runs validation, so a broken lesson fails the build.
- Lucide icons in content are kebab-case names (`server-crash`). `npm run validate` checks they exist and regenerates `components/icon-registry.generated.ts` so only the icons that are used get bundled. Don't edit that file by hand.
- Screens with the tab bar live in the `app/(tabs)/` route group; the lesson player stays outside it so it's full screen.
- This Next.js version enables Cache Components: no `dynamicParams` route config, and anything calling `usePathname`/`useSearchParams` in a layout needs a `Suspense` boundary.
- Progress rules live in `lib/progress-core.ts` (pure, unit-tested). `lib/progress.ts` is the localStorage store and the `useProgress()` hook. `lib/learning.ts` combines content and progress (locking, Continue, Discover, next lesson). Change a rule in the core and add a test for it.
- `useProgress()` returns `null` during server rendering and hydration. Render a neutral placeholder then, never a guess.
- Keep it simple: no accounts, backend, analytics or notifications (SPEC.md, design rule 6).

## Commands

- `npm run dev`: dev server (regenerates the icon registry first)
- `npm run validate`: check all content and regenerate the icon registry
- `npm run build`: validate, then build for production
- `npm test`: unit tests for progress rules and selectors
