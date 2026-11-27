"use client";
import Link from "next/link";
import { CalendarClock, CheckCircle2, Play, RotateCcw } from "lucide-react";
import { useProgress } from "@/lib/progress";
import { addDays, dayString, dueReviewCards } from "@/lib/progress-core";
import { useCatalog } from "./CatalogProvider";

/** The Review tab: what's due today, and what's coming up this week. */
export function ReviewScreen() {
  const progress = useProgress();
  const catalog = useCatalog();
  if (!progress) return null;

  const now = new Date();
  const today = dayString(now);
  // Only count cards whose lesson still exists.
  const known = new Set(catalog.courses.flatMap((c) => c.lessons.flatMap((l) => l.cardIds.map((id) => `${c.id}/${l.id}/${id}`))));
  const queue = progress.review.filter((r) => known.has(r.card));
  const due = dueReviewCards({ ...progress, review: queue }, now).length;
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i + 1);
    return { day, count: queue.filter((r) => r.due === day).length };
  });
  const upcoming = week.reduce((n, d) => n + d.count, 0);

  return (
    <>
      {due > 0 ? (
        <Link href="/review/session" className="mb-5 block rounded-3xl bg-neutral-900 p-5 text-neutral-50 active:scale-[0.99]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-neutral-50/70 uppercase">Due today</span>
            <span className="flex size-10 items-center justify-center rounded-full bg-neutral-50/15">
              <Play size={18} fill="currentColor" aria-hidden />
            </span>
          </div>
          <div className="mt-2 text-3xl font-bold tabular-nums">
            {due} {due === 1 ? "card" : "cards"}
          </div>
          <div className="text-sm text-neutral-50/70">Start review · about {Math.max(1, Math.round(due * 0.5))} min</div>
        </Link>
      ) : (
        <div className="mb-5 flex items-center gap-4 rounded-3xl bg-emerald-50 p-5">
          <CheckCircle2 size={28} className="shrink-0 text-emerald-600" aria-hidden />
          <div>
            <div className="font-semibold">Nothing due today</div>
            <div className="text-sm text-neutral-600">
              {queue.length === 0 ? "Missed questions and lesson recaps will show up here." : "You're all caught up."}
            </div>
          </div>
        </div>
      )}

      {upcoming > 0 && (
        <section className="mb-5 rounded-3xl bg-neutral-100 p-5" aria-label="Coming up">
          <h2 className="mb-3 flex items-center gap-1.5 font-semibold">
            <CalendarClock size={18} aria-hidden /> Coming up this week
          </h2>
          <ul className="flex flex-col gap-1.5 text-[15px]">
            {week
              .filter((d) => d.count > 0)
              .map((d) => (
                <li key={d.day} className="flex justify-between">
                  <span className="text-neutral-600">{label(d.day, today)}</span>
                  <span className="font-medium tabular-nums">
                    {d.count} {d.count === 1 ? "card" : "cards"}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section className="flex gap-3 rounded-3xl border-2 border-neutral-200 p-5 text-sm leading-relaxed text-neutral-600">
        <RotateCcw size={18} className="mt-0.5 shrink-0" aria-hidden />
        <p>
          Questions you miss come back the next day. Each time you get one right, it waits longer: 1, 3, 7, 14, then 30 days.
          Lesson recaps come back the day after you finish.
        </p>
      </section>
    </>
  );
}

function label(day: string, today: string) {
  if (day === addDays(today, 1)) return "Tomorrow";
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long" });
}
