"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { CheckCircle2, ChevronRight, Compass, Flame, Play, RotateCcw, Sparkles } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { currentStreak, minutesToday, reviewDueCount } from "@/lib/progress-core";
import { continueItem, discoverPicks, lessonHref, type LessonRef } from "@/lib/learning";
import { LucideIcon } from "../LucideIcon";
import { useCatalog } from "./CatalogProvider";
import { GoalRing } from "./GoalRing";

export function TodayScreen() {
  const progress = useProgress();
  const catalog = useCatalog();
  const [keepGoing, setKeepGoing] = useState(false);

  // Progress lives on the phone, so the server renders an empty frame and this fills in right away.
  if (!progress) return <TodayHeader />;

  const now = new Date();
  const streak = currentStreak(progress, now);
  const minutes = minutesToday(progress, now);
  const goal = progress.settings.dailyGoalMinutes;
  const goalMet = minutes >= goal;
  const due = reviewDueCount(progress, now);
  const resume = continueItem(catalog, progress);
  const picks = discoverPicks(catalog, progress, resume?.course.category);
  const color = (categoryId: string) => catalog.categories.find((c) => c.id === categoryId)!;
  const toGo = Math.max(1, Math.ceil(goal - minutes));

  return (
    <>
      <TodayHeader date={now} streak={streak} />

      <section className="mb-5 flex items-center gap-5 rounded-3xl bg-neutral-100 p-5" aria-label="Daily goal">
        <GoalRing minutes={minutes} goal={goal} />
        <div>
          <div className="text-lg font-semibold">{goalMet ? "Goal met" : "Today's goal"}</div>
          <p className="mt-1 text-sm leading-snug text-neutral-500">
            {goalMet
              ? "That's enough for today."
              : minutes === 0
                ? `${goal} minutes of learning instead of scrolling.`
                : `About ${toGo} more ${toGo === 1 ? "minute" : "minutes"} to go.`}
          </p>
        </div>
      </section>

      {goalMet && !keepGoing ? (
        <section className="flex flex-col items-center gap-3 rounded-3xl bg-emerald-50 p-6 text-center">
          <CheckCircle2 size={36} className="text-emerald-600" aria-hidden />
          <h2 className="text-xl font-bold">You&apos;re done for today</h2>
          <p className="text-[15px] text-neutral-600">Go do something else. Come back tomorrow to keep your streak going.</p>
          <button
            type="button"
            onClick={() => setKeepGoing(true)}
            className="mt-1 rounded-full px-4 py-2 text-sm font-medium text-neutral-500 active:bg-emerald-100"
          >
            Keep going anyway
          </button>
        </section>
      ) : (
        <>
          {resume && (
            <Link
              href={lessonHref(resume)}
              style={{ "--accent": color(resume.course.category).color } as CSSProperties}
              className="mb-5 block rounded-3xl bg-(--accent) p-5 text-white active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-white/80 uppercase">
                  {resume.kind === "resume" ? "Continue" : "Up next"}
                </span>
                <span className="flex size-10 items-center justify-center rounded-full bg-white/20">
                  <Play size={18} fill="currentColor" aria-hidden />
                </span>
              </div>
              <div className="mt-2 text-xl leading-snug font-bold">{resume.lesson.title}</div>
              <div className="text-sm text-white/80">{resume.course.title}</div>
              {resume.kind === "resume" && (
                <div className="mt-4 flex items-center gap-3 text-xs text-white/80">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-white"
                      style={{ width: `${(resume.cardIndex / resume.lesson.cardIds.length) * 100}%` }}
                    />
                  </div>
                  Card {resume.cardIndex + 1} of {resume.lesson.cardIds.length}
                </div>
              )}
            </Link>
          )}

          {picks.length > 0 && (
            <section className="mb-5">
              <h2 className="mb-3 flex items-center gap-1.5 text-lg font-semibold">
                <Sparkles size={18} aria-hidden /> Discover
              </h2>
              <ul className="grid grid-cols-2 gap-3">
                {picks.map((pick) => (
                  <li key={pick.course.id}>
                    <DiscoverCard pick={pick} category={color(pick.course.category)} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!resume && picks.length === 0 && (
            <Link href="/explore" className="mb-5 flex items-center gap-4 rounded-3xl bg-neutral-100 p-5 active:scale-[0.99]">
              <Compass size={24} aria-hidden />
              <span className="flex-1">
                <span className="block font-semibold">You&apos;ve done everything available</span>
                <span className="block text-sm text-neutral-500">Revisit a course in Explore, or add new ones.</span>
              </span>
            </Link>
          )}
        </>
      )}

      <Link
        href="/review"
        className="mt-5 flex items-center gap-4 rounded-2xl border-2 border-neutral-200 p-4 active:scale-[0.99]"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-100">
          <RotateCcw size={20} aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-semibold">Review</span>
          <span className="block text-sm text-neutral-500">
            {due === 0 ? "Nothing due today" : `${due} ${due === 1 ? "card" : "cards"} due`}
          </span>
        </span>
        {due > 0 && (
          <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-sm font-semibold text-neutral-50 tabular-nums">{due}</span>
        )}
        <ChevronRight size={20} className="text-neutral-400" aria-hidden />
      </Link>
    </>
  );
}

function TodayHeader({ date, streak }: { date?: Date; streak?: number }) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Today</h1>
        <p className="mt-1 min-h-6 text-neutral-500">
          {date?.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>
      {streak !== undefined && (
        <div
          className={`mt-1 flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold ${
            streak > 0 ? "bg-orange-50 text-orange-600" : "bg-neutral-100 text-neutral-400"
          }`}
          aria-label={`${streak} day streak`}
        >
          <Flame size={16} aria-hidden /> {streak}
        </div>
      )}
    </header>
  );
}

function DiscoverCard({ pick, category }: { pick: LessonRef; category: { title: string; icon: string; color: string } }) {
  return (
    <Link
      href={lessonHref(pick)}
      style={{ "--accent": category.color } as CSSProperties}
      className="flex h-full min-h-40 flex-col justify-between gap-4 rounded-3xl bg-(--accent)/10 p-4 active:scale-[0.98]"
    >
      <span className="flex items-center gap-2 text-xs font-semibold text-(--accent)">
        <span className="flex size-8 items-center justify-center rounded-xl bg-(--accent) text-white">
          <LucideIcon name={category.icon} size={16} />
        </span>
        {category.title}
      </span>
      <span>
        <span className="block leading-snug font-semibold">{pick.lesson.title}</span>
        <span className="mt-0.5 block text-sm text-neutral-500">
          {pick.course.title} · {pick.lesson.minutes} min
        </span>
      </span>
    </Link>
  );
}
