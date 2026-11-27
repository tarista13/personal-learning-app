"use client";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { X } from "lucide-react";
import type { Card } from "@/lib/schema";
import { cardKey, completeLesson, lessonKey, recordCardView, recordQuizMiss } from "@/lib/progress-core";
import { updateProgress, usePlayerTime, useProgress } from "@/lib/progress";
import { IntroCard } from "../cards/IntroCard";
import { ConceptCard } from "../cards/ConceptCard";
import { ExampleCard } from "../cards/ExampleCard";
import { DeeperCard } from "../cards/DeeperCard";
import { QuizCard } from "../cards/QuizCard";
import { ReflectCard } from "../cards/ReflectCard";
import { RecapCard } from "../cards/RecapCard";
import { MatchCard, matchDone, type MatchState } from "../cards/MatchCard";
import { SortCard, sortDone, type SortState } from "../cards/SortCard";
import { ScenarioCard, scenarioDone, type ScenarioState } from "../cards/ScenarioCard";
import { ProgressSegments } from "./ProgressSegments";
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

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 400;
/** Taps on these never count as "next/back" taps. */
const INTERACTIVE = "button, a, input, textarea, select, label, [data-no-nav]";

/**
 * Waits for saved progress (it only exists on the phone, not during server rendering),
 * then starts the lesson where you left off.
 */
export function LessonPlayer({ lesson }: { lesson: PlayerLesson }) {
  const progress = useProgress();
  const accent = { "--accent": lesson.color } as CSSProperties;
  if (!progress) return <div className="fixed inset-0 bg-white" style={accent} />;

  const saved = progress.lessons[lessonKey(lesson.courseId, lesson.lessonId)];
  const resumeAt = saved?.lastCardId && !saved.completedAt ? lesson.cards.findIndex((c) => c.id === saved.lastCardId) : 0;
  return <Player lesson={lesson} initialIndex={Math.max(0, resumeAt)} />;
}

function Player({ lesson, initialIndex }: { lesson: PlayerLesson; initialIndex: number }) {
  const { cards } = lesson;
  const key = lessonKey(lesson.courseId, lesson.lessonId);
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(1);
  const [done, setDone] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  // Answers on match, sort and scenario cards, kept here so they survive swiping back.
  const [cardStates, setCardStates] = useState<Record<string, unknown>>({});
  const [deeperOpen, setDeeperOpen] = useState<Record<string, boolean>>({});
  const [sessionMinutes, setSessionMinutes] = useState(0);
  const dragged = useRef(false);
  const seen = useRef(new Set<string>());
  const sessionMs = usePlayerTime(!done);

  const card = cards[index];
  // You can't move past a quiz until you've answered it.
  const blocked = !isCardFinished(card, quizAnswers[card.id], cardStates[card.id]);

  // Save your place on every card (and count each card once per session toward today's total).
  useEffect(() => {
    if (done) return;
    const cardId = cards[index].id;
    const firstView = !seen.current.has(cardId);
    seen.current.add(cardId);
    updateProgress((p) => recordCardView(p, key, cardId, new Date(), firstView));
  }, [done, index, cards, key]);

  const next = useCallback(() => {
    if (blocked) return;
    setDirection(1);
    if (index === cards.length - 1) {
      updateProgress((p) => completeLesson(p, key, new Date()));
      setSessionMinutes(sessionMs.current / 60_000);
      setDone(true);
    } else setIndex((i) => i + 1);
  }, [blocked, index, cards.length, key, sessionMs]);

  const answerQuiz = (card: Card, choice: number) => {
    setQuizAnswers((a) => ({ ...a, [card.id]: choice }));
    // Missed questions come back later in Review.
    if (card.type === "quiz" && choice !== card.answer) {
      updateProgress((p) => recordQuizMiss(p, cardKey(lesson.courseId, lesson.lessonId, card.id), new Date()));
    }
  };

  const back = useCallback(() => {
    if (index === 0) return;
    setDirection(-1);
    setIndex((i) => i - 1);
  }, [index]);

  // Arrow keys, handy when testing on a laptop.
  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("textarea, input")) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, done]);

  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    if (e.clientX - left < width / 3) back();
    else next();
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) next();
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) back();
  };

  const restart = () => {
    setQuizAnswers({});
    setDeeperOpen({});
    setCardStates({});
    setDirection(-1);
    setIndex(0);
    setDone(false);
  };

  return (
    <div
      className="fixed inset-0 flex flex-col bg-white text-neutral-900 select-none"
      style={{ "--accent": lesson.color } as CSSProperties}
    >
      <header className="flex items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
        <ProgressSegments total={cards.length} current={done ? cards.length : index} />
        <Link
          href="/"
          aria-label="Close lesson"
          className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-neutral-500 active:bg-neutral-100"
        >
          <X size={22} />
        </Link>
      </header>

      {done ? (
        <LessonComplete lesson={lesson} sessionMinutes={sessionMinutes} onRestart={restart} />
      ) : (
        <div className="relative flex flex-1 overflow-hidden" onClick={onTap}>
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.div
              key={card.id}
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 48, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -48, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              dragSnapToOrigin
              onDragStart={() => (dragged.current = true)}
              onDragEnd={onDragEnd}
              className="absolute inset-0 flex flex-col overflow-y-auto px-6 pt-4 pb-[max(env(safe-area-inset-bottom),1.5rem)]"
            >
              <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
                <CardView
                  card={card}
                  cardKey={`${lesson.courseId}/${lesson.lessonId}/${card.id}`}
                  quizAnswer={quizAnswers[card.id]}
                  onQuizAnswer={(i) => answerQuiz(card, i)}
                  deeperOpen={!!deeperOpen[card.id]}
                  onDeeperOpen={() => setDeeperOpen((o) => ({ ...o, [card.id]: true }))}
                  cardState={cardStates[card.id]}
                  onCardState={(st) => setCardStates((all) => ({ ...all, [card.id]: st }))}
                  onNext={next}
                />
                {!HAS_OWN_BUTTONS.has(card.type) && (
                  <p className="pt-6 text-center text-xs text-neutral-300">
                    {index === cards.length - 1 ? "Tap to finish" : "Tap or swipe to continue"}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

/** Cards with their own Continue/Skip buttons, so the "tap to continue" hint is hidden. */
const HAS_OWN_BUTTONS = new Set<Card["type"]>(["quiz", "deeper", "match", "sort", "scenario"]);

/** Exercises must be finished before you can move on. */
function isCardFinished(card: Card, quizAnswer: number | undefined, state: unknown): boolean {
  switch (card.type) {
    case "quiz":
      return quizAnswer !== undefined;
    case "match":
      return matchDone(card, state as MatchState | undefined);
    case "sort":
      return sortDone(card, state as SortState | undefined);
    case "scenario":
      return scenarioDone(state as ScenarioState | undefined);
    default:
      return true;
  }
}

function CardView({
  card,
  cardKey,
  quizAnswer,
  onQuizAnswer,
  deeperOpen,
  onDeeperOpen,
  cardState,
  onCardState,
  onNext,
}: {
  card: Card;
  cardKey: string;
  quizAnswer: number | undefined;
  onQuizAnswer: (i: number) => void;
  deeperOpen: boolean;
  onDeeperOpen: () => void;
  cardState: unknown;
  onCardState: (state: unknown) => void;
  onNext: () => void;
}) {
  switch (card.type) {
    case "intro":
      return <IntroCard card={card} />;
    case "concept":
      return <ConceptCard card={card} />;
    case "example":
      return <ExampleCard card={card} />;
    case "deeper":
      return <DeeperCard card={card} open={deeperOpen} onOpen={onDeeperOpen} onSkip={onNext} />;
    case "quiz":
      return <QuizCard card={card} chosen={quizAnswer} onChoose={onQuizAnswer} onContinue={onNext} />;
    case "reflect":
      return <ReflectCard card={card} cardKey={cardKey} />;
    case "recap":
      return <RecapCard card={card} />;
    case "match":
      return <MatchCard card={card} state={cardState as MatchState | undefined} onChange={onCardState} onContinue={onNext} />;
    case "sort":
      return <SortCard card={card} state={cardState as SortState | undefined} onChange={onCardState} onContinue={onNext} />;
    case "scenario":
      return <ScenarioCard card={card} state={cardState as ScenarioState | undefined} onChange={onCardState} onContinue={onNext} />;
  }
}
