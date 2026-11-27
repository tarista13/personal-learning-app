"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { Check } from "lucide-react";
import type { CardOf } from "@/lib/schema";
import { shuffledOrder } from "./shuffle";

export type MatchState = { matched: number[]; mistakes: number };
export const matchDone = (card: CardOf<"match">, s?: MatchState) => (s?.matched.length ?? 0) === card.pairs.length;

type Pick = { side: "left" | "right"; pair: number } | null;

/** Tap a term and its meaning (either order). Right pairs lock in green; wrong ones shake. */
export function MatchCard({
  card,
  state = { matched: [], mistakes: 0 },
  onChange,
  onContinue,
}: {
  card: CardOf<"match">;
  state?: MatchState;
  onChange: (s: MatchState) => void;
  onContinue: () => void;
}) {
  const [pick, setPick] = useState<Pick>(null);
  const [wrong, setWrong] = useState<{ left: number; right: number; n: number } | null>(null);
  const rightOrder = shuffledOrder(card.pairs.length, card.id);
  const done = matchDone(card, state);

  const choose = (side: "left" | "right", pair: number) => {
    if (state.matched.includes(pair)) return;
    if (!pick || pick.side === side) return setPick({ side, pair });
    // One from each side: a match if they're the same pair.
    if (pick.pair === pair) {
      onChange({ ...state, matched: [...state.matched, pair] });
    } else {
      const left = side === "left" ? pair : pick.pair;
      const right = side === "right" ? pair : pick.pair;
      setWrong({ left, right, n: (wrong?.n ?? 0) + 1 });
      onChange({ ...state, mistakes: state.mistakes + 1 });
    }
    setPick(null);
  };

  const cell = (side: "left" | "right", pair: number, text: string) => {
    const isMatched = state.matched.includes(pair);
    const isPicked = pick?.side === side && pick.pair === pair;
    const isWrong = wrong && wrong[side] === pair;
    return (
      <motion.button
        key={`${side}-${pair}-${isWrong ? wrong.n : 0}`}
        type="button"
        disabled={isMatched}
        onClick={() => choose(side, pair)}
        animate={isWrong ? { x: [0, -5, 5, -3, 3, 0] } : {}}
        transition={{ duration: 0.3 }}
        aria-pressed={isPicked}
        className={`flex min-h-14 items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] leading-snug font-medium transition-colors ${
          isMatched
            ? "border-emerald-500 bg-emerald-50 text-emerald-900"
            : isPicked
              ? "border-(--accent) bg-(--accent)/10"
              : isWrong
                ? "border-rose-300 bg-surface"
                : "border-neutral-200 bg-surface active:scale-[0.98]"
        }`}
      >
        <span>{text}</span>
        {isMatched && <Check size={16} className="shrink-0 text-emerald-600" aria-label="Matched" />}
      </motion.button>
    );
  };

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Match the pairs</div>
        <h2 className="text-2xl font-bold tracking-tight text-balance">{card.prompt ?? "Tap a term, then what it means"}</h2>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-2.5">{card.pairs.map((p, i) => cell("left", i, p.left))}</div>
        <div className="flex flex-col gap-2.5">{rightOrder.map((i) => cell("right", i, card.pairs[i].right))}</div>
      </div>
      <div className="min-h-24" aria-live="polite">
        {done ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
            <p className="text-[15px] text-neutral-600">
              <span className="font-semibold text-emerald-600">All matched. </span>
              {state.mistakes === 0 ? "No mistakes." : `${state.mistakes} wrong ${state.mistakes === 1 ? "try" : "tries"} along the way.`}
            </p>
            <button type="button" onClick={onContinue} className="rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]">
              Continue
            </button>
          </motion.div>
        ) : (
          <p className="text-sm text-neutral-400">
            {state.matched.length} of {card.pairs.length} matched
          </p>
        )}
      </div>
    </div>
  );
}
