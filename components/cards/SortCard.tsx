"use client";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";
import type { CardOf } from "@/lib/schema";

/** `answers`: the group picked for each item so far. `seen`: how many answers' feedback has been dismissed. */
export type SortState = { answers: (0 | 1)[]; seen: number };
export const sortDone = (card: CardOf<"sort">, s?: SortState) => !!s && s.answers.length === card.items.length && s.seen === s.answers.length;

/**
 * One item at a time: tap the group it belongs to. A right answer moves straight on;
 * a wrong one shows the right group (and why) until you tap Next.
 */
export function SortCard({
  card,
  state = { answers: [], seen: 0 },
  onChange,
  onContinue,
}: {
  card: CardOf<"sort">;
  state?: SortState;
  onChange: (s: SortState) => void;
  onContinue: () => void;
}) {
  const { answers, seen } = state;
  const last = answers.length - 1;
  // A wrong answer stays on screen (with the right group and why) until you tap Next.
  const showingMistake = seen < answers.length;
  const done = sortDone(card, state);
  const current = card.items[answers.length];
  const right = answers.filter((a, i) => a === card.items[i].group).length;

  const answer = (group: 0 | 1) => {
    const correct = group === card.items[answers.length].group;
    onChange({ answers: [...answers, group], seen: correct ? answers.length + 1 : seen });
  };
  const acknowledge = () => onChange({ answers, seen: answers.length });

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Sort it</div>
        <h2 className="text-2xl font-bold tracking-tight text-balance">{card.prompt}</h2>
      </div>

      {/* The two groups, filling up as you go */}
      <div className="grid grid-cols-2 gap-2.5">
        {card.groups.map((g, gi) => (
          <div key={gi} className="flex min-h-24 flex-col gap-1.5 rounded-2xl bg-neutral-100 p-3">
            <div className="text-sm font-semibold">{g}</div>
            {answers.map((a, i) =>
              card.items[i].group === gi ? (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-start gap-1.5 text-xs leading-snug text-neutral-600"
                >
                  {a === gi ? (
                    <Check size={14} className="mt-px shrink-0 text-emerald-600" aria-label="Right" />
                  ) : (
                    <X size={14} className="mt-px shrink-0 text-rose-500" aria-label="Wrong at first" />
                  )}
                  {card.items[i].text}
                </motion.div>
              ) : null,
            )}
          </div>
        ))}
      </div>

      <div className="min-h-44" aria-live="polite">
        <AnimatePresence mode="wait">
          {showingMistake ? (
            <motion.div key={`why-${last}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-3">
              <p className="text-[15px] leading-relaxed text-neutral-600">
                <span className="font-semibold text-rose-500">Not quite. </span>
                &ldquo;{card.items[last].text}&rdquo; is <span className="font-semibold">{card.groups[card.items[last].group]}</span>.
                {card.items[last].why ? ` ${card.items[last].why}` : ""}
              </p>
              <button type="button" onClick={acknowledge} className="rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]">
                Next
              </button>
            </motion.div>
          ) : current ? (
            <motion.div key={`item-${answers.length}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="flex flex-col gap-3">
              <div className="rounded-2xl border-2 border-neutral-200 bg-surface p-4 text-center text-[16px] leading-snug font-medium">
                {current.text}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {card.groups.map((g, gi) => (
                  <button
                    key={gi}
                    type="button"
                    onClick={() => answer(gi as 0 | 1)}
                    className="rounded-2xl bg-(--accent) px-3 py-3 font-semibold text-white active:scale-[0.97]"
                  >
                    {g}
                  </button>
                ))}
              </div>
              <p className="text-center text-xs text-neutral-400">
                {answers.length + 1} of {card.items.length}
              </p>
            </motion.div>
          ) : done ? (
            <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
              <p className="text-[15px] text-neutral-600">
                <span className={`font-semibold ${right === card.items.length ? "text-emerald-600" : "text-neutral-900"}`}>
                  {right} of {card.items.length} right.
                </span>{" "}
                {right === card.items.length ? "Nicely sorted." : "The groups above show where each one belongs."}
              </p>
              <button type="button" onClick={onContinue} className="rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]">
                Continue
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
