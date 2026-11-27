"use client";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Compass } from "lucide-react";
import type { CardOf } from "@/lib/schema";

export type ScenarioState = { chosen: number[] };
export const scenarioDone = (s?: ScenarioState) => (s?.chosen.length ?? 0) > 0;

/** Pick what you'd do and see how it plays out. Then you can open the other choices too. */
export function ScenarioCard({
  card,
  state = { chosen: [] },
  onChange,
  onContinue,
}: {
  card: CardOf<"scenario">;
  state?: ScenarioState;
  onChange: (s: ScenarioState) => void;
  onContinue: () => void;
}) {
  const first = state.chosen[0];
  const open = (i: number) => {
    if (!state.chosen.includes(i)) onChange({ chosen: [...state.chosen, i] });
  };

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-(--accent) uppercase">
          <Compass size={14} aria-hidden /> Your call
        </div>
        <p className="text-[17px] leading-relaxed text-neutral-600">{card.situation}</p>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-balance">{card.prompt}</h2>
      </div>

      <div className="flex flex-col gap-2.5">
        {card.choices.map((choice, i) => {
          const isOpen = state.chosen.includes(i);
          return (
            <div
              key={i}
              className={`overflow-hidden rounded-2xl border-2 transition-colors ${
                i === first ? "border-(--accent)" : isOpen ? "border-neutral-300" : "border-neutral-200"
              }`}
            >
              <button
                type="button"
                onClick={() => open(i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[16px] font-medium active:bg-neutral-50"
              >
                <span>
                  {choice.text}
                  {i === first && <span className="ml-2 text-xs font-semibold text-(--accent)">Your pick</span>}
                </span>
                {first !== undefined && !isOpen && <ChevronDown size={18} className="shrink-0 text-neutral-400" aria-hidden />}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="bg-neutral-50 px-4 pt-1 pb-3.5 text-[15px] leading-relaxed text-neutral-600"
                  >
                    {choice.outcome}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="min-h-24" aria-live="polite">
        {first !== undefined && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
            {state.chosen.length < card.choices.length && (
              <p className="text-sm text-neutral-500">Tap the other choices to see how they&apos;d play out.</p>
            )}
            <button type="button" onClick={onContinue} className="rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]">
              Continue
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
