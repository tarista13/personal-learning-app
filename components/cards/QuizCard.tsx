"use client";
import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import type { CardOf } from "@/lib/schema";

/** Instant feedback: the first tap locks in the answer and shows the explanation. */
export function QuizCard({
  card,
  chosen,
  onChoose,
  onContinue,
}: {
  card: CardOf<"quiz">;
  chosen: number | undefined;
  onChoose: (i: number) => void;
  onContinue: () => void;
}) {
  const answered = chosen !== undefined;
  const correct = chosen === card.answer;

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Quick check</div>
        <h2 className="text-2xl font-bold tracking-tight text-balance">{card.question}</h2>
      </div>

      <div className="flex flex-col gap-2.5" role="radiogroup" aria-label={card.question}>
        {card.options.map((option, i) => {
          const isAnswer = i === card.answer;
          const isChosen = i === chosen;
          let style = "border-neutral-200 bg-surface";
          if (answered && isAnswer) style = "border-emerald-500 bg-emerald-50 text-emerald-900";
          else if (answered && isChosen) style = "border-rose-400 bg-rose-50 text-rose-900";
          else if (answered) style = "border-neutral-200 bg-surface opacity-50";
          return (
            <motion.button
              key={i}
              type="button"
              role="radio"
              aria-checked={isChosen}
              disabled={answered}
              onClick={() => onChoose(i)}
              animate={answered && isChosen && !isAnswer ? { x: [0, -6, 6, -4, 4, 0] } : {}}
              transition={{ duration: 0.35 }}
              className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[16px] font-medium transition-colors ${style} ${answered ? "" : "active:scale-[0.98]"}`}
            >
              <span>{option}</span>
              {answered && isAnswer && <Check size={20} className="shrink-0 text-emerald-600" aria-label="Correct answer" />}
              {answered && isChosen && !isAnswer && <X size={20} className="shrink-0 text-rose-500" aria-label="Your answer" />}
            </motion.button>
          );
        })}
      </div>

      <div className="min-h-32" aria-live="polite">
        {answered && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
            <p className="text-[15px] leading-relaxed text-neutral-600">
              <span className={`font-semibold ${correct ? "text-emerald-600" : "text-rose-500"}`}>
                {correct ? "Correct. " : "Not quite. "}
              </span>
              {card.explanation}
            </p>
            <button
              type="button"
              onClick={onContinue}
              className="rounded-2xl bg-neutral-900 px-5 py-3.5 font-semibold text-neutral-50 active:scale-[0.98]"
            >
              Continue
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
