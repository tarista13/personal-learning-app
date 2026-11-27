"use client";
// A lesson: the shared card deck plus saving your place, misses for Review, and completion.
import { useCallback, useState, type CSSProperties } from "react";
import type { Card } from "@/lib/schema";
import { cardKey, completeLesson, lessonKey, recordCardView, recordMiss } from "@/lib/progress-core";
import { updateProgress, usePlayerTime, useProgress } from "@/lib/progress";
import { CardDeck, type DeckCard } from "./CardDeck";
import { LessonComplete } from "./LessonComplete";

export type PlayerLesson = {
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  minutes: number;
  color: string;
  cards: Card[];
};

/**
 * Waits for saved progress (it only exists on the phone, not during server rendering),
 * then starts the lesson where you left off.
 */
export function LessonPlayer({ lesson }: { lesson: PlayerLesson }) {
  const progress = useProgress();
  if (!progress) return <div className="fixed inset-0 bg-surface" style={{ "--accent": lesson.color } as CSSProperties} />;

  const saved = progress.lessons[lessonKey(lesson.courseId, lesson.lessonId)];
  const resumeAt = saved?.lastCardId && !saved.completedAt ? lesson.cards.findIndex((c) => c.id === saved.lastCardId) : 0;
  return <Player lesson={lesson} initialIndex={Math.max(0, resumeAt)} />;
}

function Player({ lesson, initialIndex }: { lesson: PlayerLesson; initialIndex: number }) {
  const key = lessonKey(lesson.courseId, lesson.lessonId);
  const [cards] = useState<DeckCard[]>(() =>
    lesson.cards.map((card) => ({ key: cardKey(lesson.courseId, lesson.lessonId, card.id), card, color: lesson.color })),
  );
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0); // bumping it restarts the deck from the first card
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const sessionMs = usePlayerTime(!done);

  // Save your place on every card (and count each card once per session toward today's total).
  const onShow = useCallback(
    (c: DeckCard, _i: number, firstView: boolean) => updateProgress((p) => recordCardView(p, key, c.card.id, new Date(), firstView)),
    [key],
  );

  // A missed exercise (wrong quiz answer, a sort or match with mistakes) comes back in Review.
  const onResult = useCallback((c: DeckCard, correct: boolean) => {
    if (!correct) updateProgress((p) => recordMiss(p, c.key, new Date()));
  }, []);

  // The lesson's recap is scheduled for Review tomorrow.
  const onFinish = () => {
    const recaps = cards.filter((c) => c.card.type === "recap").map((c) => c.key);
    updateProgress((p) => completeLesson(p, key, new Date(), recaps));
    setSessionMinutes(sessionMs.current / 60_000);
    setDone(true);
  };

  const restart = () => {
    setDone(false);
    setRound((r) => r + 1);
  };

  return (
    <CardDeck
      key={round}
      cards={cards}
      initialIndex={round === 0 ? initialIndex : 0}
      onShow={onShow}
      onResult={onResult}
      onFinish={onFinish}
      finished={done ? <LessonComplete lesson={lesson} sessionMinutes={sessionMinutes} onRestart={restart} /> : null}
    />
  );
}
