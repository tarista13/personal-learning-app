"use client";
// Review: the shared card deck with only today's due cards, from any lesson. Right answers
// push a card further out (1 → 3 → 7 → 14 → 30 days); wrong ones bring it back tomorrow.
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { CheckCircle2, Flame, RotateCcw } from "lucide-react";
import type { Reviewable } from "@/lib/content";
import { getProgress, updateProgress, usePlayerTime, useProgress } from "@/lib/progress";
import { completeReviewSession, countCardView, currentStreak, dueReviewCards, recordReviewResult } from "@/lib/progress-core";
import { CardDeck, type DeckCard } from "./CardDeck";

export function ReviewPlayer({ reviewables }: { reviewables: Record<string, Reviewable> }) {
  const progress = useProgress();
  if (!progress) return <div className="fixed inset-0 bg-surface" />;
  return <Session reviewables={reviewables} />;
}

function Session({ reviewables }: { reviewables: Record<string, Reviewable> }) {
  // Work out what's due once, when the session opens. Answering changes what's due, and
  // recomputing would end the session early (on the last answer nothing is due any more).
  // Cards whose lesson was removed from the content are skipped.
  const [cards] = useState<DeckCard[]>(() =>
    dueReviewCards(getProgress(), new Date())
      .filter((k) => reviewables[k])
      .map((key) => ({ key, ...reviewables[key] })),
  );
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  usePlayerTime(!done && cards.length > 0);

  const onShow = useCallback((c: DeckCard, _i: number, firstView: boolean) => {
    if (!firstView) return;
    updateProgress((p) => {
      const counted = countCardView(p, new Date());
      // Re-reading a recap is the review, so it counts as remembered.
      return c.card.type === "recap" ? recordReviewResult(counted, c.key, true, new Date()) : counted;
    });
    if (c.card.type === "recap") setResults((r) => ({ ...r, [c.key]: true }));
  }, []);

  const onResult = useCallback((c: DeckCard, correct: boolean) => {
    updateProgress((p) => recordReviewResult(p, c.key, correct, new Date()));
    setResults((r) => ({ ...r, [c.key]: correct }));
  }, []);

  const onFinish = () => {
    updateProgress((p) => completeReviewSession(p, new Date()));
    setDone(true);
  };

  const right = Object.values(results).filter(Boolean).length;
  if (cards.length === 0) return <NothingDue />;
  return (
    <CardDeck
      cards={cards}
      onShow={onShow}
      onResult={onResult}
      onFinish={onFinish}
      finished={done ? <ReviewComplete total={cards.length} right={right} /> : null}
    />
  );
}

function ReviewComplete({ total, right }: { total: number; right: number }) {
  const progress = useProgress();
  const streak = progress ? currentStreak(progress, new Date()) : 0;
  const missed = total - right;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 14 }}
        className="flex size-24 items-center justify-center rounded-[1.75rem] bg-emerald-50 text-emerald-600"
      >
        <CheckCircle2 size={48} strokeWidth={1.6} aria-hidden />
      </motion.div>
      <div>
        <div className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">Review done</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {right} of {total} remembered
        </h1>
        <p className="mt-2 max-w-xs text-[15px] text-neutral-500">
          {missed === 0
            ? "Each of these comes back later, a bit further out each time."
            : `The ${missed === 1 ? "one" : missed} you missed ${missed === 1 ? "comes" : "come"} back tomorrow. The rest come back later.`}
        </p>
      </div>
      <p className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-600">
        <Flame size={16} aria-hidden /> {streak} day streak
      </p>
      <Link href="/" className="w-full max-w-xs rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]">
        Done
      </Link>
    </div>
  );
}

function NothingDue() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-surface px-6 text-center text-neutral-900">
      <RotateCcw size={36} className="text-neutral-400" aria-hidden />
      <h1 className="text-2xl font-bold">Nothing to review today</h1>
      <p className="max-w-xs text-neutral-500">Missed questions and lesson recaps show up here when they&apos;re due.</p>
      <Link href="/" className="rounded-2xl bg-neutral-900 px-5 py-3 font-semibold text-neutral-50">
        Back to Today
      </Link>
    </div>
  );
}
