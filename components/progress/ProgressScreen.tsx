"use client";
import { motion } from "motion/react";
import { useRef, useState, type CSSProperties } from "react";
import { BookOpenCheck, Download, Flame, NotebookPen, Target, Trophy, Upload } from "lucide-react";
import { getProgress, replaceProgress, updateProgress, useProgress } from "@/lib/progress";
import {
  currentStreak,
  dayString,
  isLessonDone,
  lessonKey,
  markExported,
  minutesThisWeek,
  parseProgress,
  setDailyGoal,
  type Progress,
} from "@/lib/progress-core";
import { LucideIcon } from "../LucideIcon";
import { useCatalog } from "./CatalogProvider";

type Prompts = Record<string, { prompt: string; label: string; color: string }>;
const GOALS = [5, 10, 15, 20, 30];

export function ProgressScreen({ prompts }: { prompts: Prompts }) {
  const progress = useProgress();
  if (!progress) return null;
  return (
    <div className="flex flex-col gap-5">
      <Stats progress={progress} />
      <Week progress={progress} />
      <ByCategory progress={progress} />
      <Journal progress={progress} prompts={prompts} />
      <Settings progress={progress} />
      <Backup progress={progress} />
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-neutral-100 p-5">
      <h2 className="mb-3 flex items-center gap-1.5 text-lg font-semibold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stats({ progress }: { progress: Progress }) {
  const lessonsDone = Object.values(progress.lessons).filter((l) => l.completedAt).length;
  const items = [
    { icon: Flame, value: currentStreak(progress, new Date()), label: "day streak", tint: "text-orange-500" },
    { icon: Trophy, value: progress.streak.longest, label: "longest", tint: "text-amber-500" },
    { icon: BookOpenCheck, value: lessonsDone, label: lessonsDone === 1 ? "lesson done" : "lessons done", tint: "text-emerald-600" },
  ];
  return (
    <dl className="grid grid-cols-3 gap-2.5">
      {items.map(({ icon: Icon, value, label, tint }) => (
        <div key={label} className="flex flex-col items-center gap-1 rounded-2xl bg-neutral-100 px-2 py-4">
          <Icon size={20} className={tint} aria-hidden />
          <dd className="text-2xl font-bold tabular-nums">{value}</dd>
          <dt className="text-xs text-neutral-500">{label}</dt>
        </div>
      ))}
    </dl>
  );
}

function Week({ progress }: { progress: Progress }) {
  const now = new Date();
  const days = minutesThisWeek(progress, now);
  const goal = progress.settings.dailyGoalMinutes;
  const top = Math.max(goal, ...days.map((d) => d.minutes));
  const total = Math.round(days.reduce((n, d) => n + d.minutes, 0));
  const today = dayString(now);
  const H = 112;
  return (
    <Section title="Minutes this week">
      <p className="-mt-2 mb-4 text-sm text-neutral-500">
        {total} {total === 1 ? "minute" : "minutes"} in the last 7 days · goal {goal} a day
      </p>
      <div className="relative" style={{ height: H + 22 }}>
        {/* The daily goal */}
        <div
          className="absolute inset-x-0 border-t border-dashed border-neutral-400"
          style={{ top: H - (goal / top) * H }}
          aria-hidden
        />
        <ol className="absolute inset-0 flex items-end gap-2" aria-label="Minutes per day">
          {days.map((d, i) => {
            const [y, m, dd] = d.day.split("-").map(Number);
            const name = new Date(y, m - 1, dd).toLocaleDateString(undefined, { weekday: "short" });
            const met = d.minutes >= goal;
            return (
              <li key={d.day} className="flex flex-1 flex-col items-center gap-1.5" aria-label={`${name}: ${Math.round(d.minutes)} minutes`}>
                <div className="flex w-full items-end" style={{ height: H }}>
                  <motion.div
                    className={`w-full rounded-t-lg ${met ? "bg-emerald-500" : d.minutes > 0 ? "bg-neutral-900" : "bg-neutral-300"}`}
                    initial={{ height: 0 }}
                    animate={{ height: Math.max(d.minutes > 0 ? 4 : 2, (d.minutes / top) * H) }}
                    transition={{ delay: i * 0.05, duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <span className={`text-[11px] ${d.day === today ? "font-bold" : "text-neutral-500"}`}>{name.slice(0, 2)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}

function ByCategory({ progress }: { progress: Progress }) {
  const catalog = useCatalog();
  const rows = catalog.categories
    .map((cat) => {
      const lessons = catalog.courses.filter((c) => c.category === cat.id).flatMap((c) => c.lessons.map((l) => lessonKey(c.id, l.id)));
      return { cat, total: lessons.length, done: lessons.filter((k) => isLessonDone(progress, k)).length };
    })
    .filter((r) => r.total > 0);
  if (rows.length === 0) return null;
  return (
    <Section title="Lessons by topic">
      <ul className="flex flex-col gap-3.5">
        {rows.map(({ cat, total, done }) => (
          <li key={cat.id} className="flex items-center gap-3" style={{ "--accent": cat.color } as CSSProperties}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-(--accent) text-white">
              <LucideIcon name={cat.icon} size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">{cat.title}</span>
                <span className="text-neutral-500 tabular-nums">
                  {done}/{total}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200">
                <div className="h-full rounded-full bg-(--accent)" style={{ width: `${(done / total) * 100}%` }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Journal({ progress, prompts }: { progress: Progress; prompts: Prompts }) {
  const entries = [...progress.reflections].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Section title="Journal" icon={<NotebookPen size={18} aria-hidden />}>
      {entries.length === 0 ? (
        <p className="text-sm text-neutral-500">Your answers to reflection prompts in lessons are kept here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((e) => {
            const p = prompts[e.card];
            return (
              <li key={e.card} className="rounded-2xl bg-surface p-4" style={{ "--accent": p?.color ?? "#737373" } as CSSProperties}>
                <div className="mb-1 flex justify-between gap-3 text-xs text-neutral-400">
                  <span className="truncate">{p?.label ?? "A lesson no longer in the app"}</span>
                  <time dateTime={e.date} className="shrink-0">
                    {formatDay(e.date)}
                  </time>
                </div>
                {p && <div className="mb-2 text-[15px] font-semibold text-(--accent)">{p.prompt}</div>}
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-neutral-700">{e.text}</p>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function Settings({ progress }: { progress: Progress }) {
  const goal = progress.settings.dailyGoalMinutes;
  return (
    <Section title="Daily goal" icon={<Target size={18} aria-hidden />}>
      <p className="-mt-2 mb-3 text-sm text-neutral-500">Once you reach it, Today tells you you&apos;re done.</p>
      <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Daily goal in minutes">
        {GOALS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={m === goal}
            onClick={() => updateProgress((p) => setDailyGoal(p, m))}
            className={`rounded-xl py-2.5 text-sm font-semibold tabular-nums ${
              m === goal ? "bg-neutral-900 text-neutral-50" : "bg-surface text-neutral-600 active:bg-neutral-200"
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
    </Section>
  );
}

function Backup({ progress }: { progress: Progress }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const last = progress.settings.lastExportedAt;

  const exportBackup = async () => {
    const now = new Date();
    const name = `learn-backup-${dayString(now)}.json`;
    const data = markExported(getProgress(), now);
    const file = new File([JSON.stringify(data, null, 2)], name, { type: "application/json" });
    try {
      // On iPhone this opens the share sheet, where "Save to Files" keeps the backup.
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
      } else {
        const url = URL.createObjectURL(file);
        const a = Object.assign(document.createElement("a"), { href: url, download: name });
        a.click();
        URL.revokeObjectURL(url);
      }
      updateProgress((p) => markExported(p, now));
      setMessage({ ok: true, text: `Exported ${name}.` });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setMessage({ ok: false, text: "Couldn't export. Try again." });
    }
  };

  const importBackup = async (file: File) => {
    const parsed = parseProgress(await file.text());
    if (!parsed) {
      setMessage({ ok: false, text: "That file isn't a backup from this app, so nothing was changed." });
      return;
    }
    const lessons = Object.values(parsed.lessons).filter((l) => l.completedAt).length;
    const ok = window.confirm(
      `Replace the progress on this phone with this backup (${lessons} ${lessons === 1 ? "lesson" : "lessons"} done, ${parsed.reflections.length} journal entries)? Your current progress is replaced.`,
    );
    if (!ok) return;
    replaceProgress(parsed);
    setMessage({ ok: true, text: "Backup restored." });
  };

  return (
    <Section title="Backup">
      <p className="-mt-2 mb-3 text-sm leading-relaxed text-neutral-500">
        Your progress lives only on this phone. Deleting the app erases it, so export a backup now and then.{" "}
        <span className="font-medium text-neutral-700">Last export: {last ? formatDay(dayString(new Date(last))) : "never"}.</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={exportBackup}
          className="flex items-center justify-center gap-2 rounded-2xl bg-neutral-900 py-3 font-semibold text-neutral-50 active:scale-[0.98]"
        >
          <Download size={18} aria-hidden /> Export
        </button>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex items-center justify-center gap-2 rounded-2xl bg-surface py-3 font-semibold active:scale-[0.98]"
        >
          <Upload size={18} aria-hidden /> Import
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Backup file to import"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) importBackup(file);
        }}
      />
      {message && (
        <p role="status" className={`mt-3 text-sm ${message.ok ? "text-emerald-600" : "text-rose-500"}`}>
          {message.text}
        </p>
      )}
    </Section>
  );
}

function formatDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
