"use client";
// The card-by-card player shared by lessons and Review: progress bar, tap/swipe/arrow-key
// navigation, and exercises that must be finished before moving on.
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Card } from "@/lib/schema";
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

/** A card plus where it comes from: `key` is "courseId/lessonId/cardId". */
export type DeckCard = { key: string; card: Card; color: string; label?: string };

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 400;
/** Taps on these never count as "next/back" taps. */
const INTERACTIVE = "button, a, input, textarea, select, label, [data-no-nav]";

export function CardDeck({
  cards,
  initialIndex = 0,
  finished,
  onShow,
  onResult,
  onFinish,
}: {
  cards: DeckCard[];
  initialIndex?: number;
  /** Shown instead of the cards once the last card is passed (null until then). */
  finished: ReactNode | null;
  /** A card came on screen. `firstView` is false when you swipe back to it. */
  onShow?: (c: DeckCard, index: number, firstView: boolean) => void;
  /** An exercise was finished: quiz answered, match completed, sort completed. */
  onResult?: (c: DeckCard, correct: boolean) => void;
  /** You moved past the last card. */
  onFinish: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  // Answers on match, sort and scenario cards, kept here so they survive swiping back.
  const [cardStates, setCardStates] = useState<Record<string, unknown>>({});
  const [deeperOpen, setDeeperOpen] = useState<Record<string, boolean>>({});
  const dragged = useRef(false);
  const seen = useRef(new Set<string>());
  const done = finished !== null;

  const current = cards[index];
  const { card } = current;
  const blocked = !isCardFinished(card, quizAnswers[current.key], cardStates[current.key]);

  useEffect(() => {
    if (done) return;
    const c = cards[index];
    const firstView = !seen.current.has(c.key);
    seen.current.add(c.key);
    onShow?.(c, index, firstView);
    // onShow is a callback from the parent; re-running on its identity would double-count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, index, cards]);

  const next = useCallback(() => {
    if (blocked) return;
    setDirection(1);
    if (index === cards.length - 1) onFinish();
    else setIndex((i) => i + 1);
  }, [blocked, index, cards.length, onFinish]);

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

  const answerQuiz = (c: DeckCard, choice: number) => {
    if (quizAnswers[c.key] !== undefined || c.card.type !== "quiz") return;
    setQuizAnswers((a) => ({ ...a, [c.key]: choice }));
    onResult?.(c, choice === c.card.answer);
  };

  const updateCardState = (c: DeckCard, state: unknown) => {
    const wasDone = isCardFinished(c.card, undefined, cardStates[c.key]);
    setCardStates((all) => ({ ...all, [c.key]: state }));
    if (wasDone || !isCardFinished(c.card, undefined, state)) return;
    // Just finished an exercise: report whether it went without mistakes.
    if (c.card.type === "match") onResult?.(c, (state as MatchState).mistakes === 0);
    if (c.card.type === "sort") {
      const sort = c.card;
      onResult?.(c, (state as SortState).answers.every((a, i) => a === sort.items[i].group));
    }
  };

  return (
    <div
      className="fixed inset-0 flex flex-col bg-surface text-neutral-900 select-none"
      style={{ "--accent": current.color } as CSSProperties}
    >
      <header className="flex items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
        <ProgressSegments total={cards.length} current={done ? cards.length : index} />
        <Link
          href="/"
          aria-label="Close"
          className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-neutral-500 active:bg-neutral-100"
        >
          <X size={22} />
        </Link>
      </header>

      {done ? (
        finished
      ) : (
        <div className="relative flex flex-1 overflow-hidden" onClick={onTap}>
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.div
              key={current.key}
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
              style={{ "--accent": current.color } as CSSProperties}
              className="absolute inset-0 flex flex-col overflow-y-auto px-6 pt-4 pb-[max(env(safe-area-inset-bottom),1.5rem)]"
            >
              <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
                {current.label && <div className="mb-1 truncate text-xs font-medium text-neutral-400">{current.label}</div>}
                <CardView
                  card={card}
                  cardKey={current.key}
                  quizAnswer={quizAnswers[current.key]}
                  onQuizAnswer={(i) => answerQuiz(current, i)}
                  deeperOpen={!!deeperOpen[current.key]}
                  onDeeperOpen={() => setDeeperOpen((o) => ({ ...o, [current.key]: true }))}
                  cardState={cardStates[current.key]}
                  onCardState={(st) => updateCardState(current, st)}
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
