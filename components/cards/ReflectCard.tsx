"use client";
import { PenLine } from "lucide-react";
import type { CardOf } from "@/lib/schema";
import { getProgress, updateProgress } from "@/lib/progress";
import { saveReflection } from "@/lib/progress-core";

/** A personal prompt. The answer is saved to the journal (Progress tab) on this phone as you type. */
export function ReflectCard({ card, cardKey }: { card: CardOf<"reflect">; cardKey: string }) {
  // The player only renders once progress has loaded, so reading it here is safe.
  const saved = getProgress().reflections.find((r) => r.card === cardKey)?.text ?? "";

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-(--accent)/12 text-(--accent)">
        <PenLine size={26} aria-hidden />
      </div>
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Reflect</div>
        <h2 className="text-2xl font-bold tracking-tight text-balance">{card.prompt}</h2>
      </div>
      <textarea
        defaultValue={saved}
        rows={4}
        onChange={(e) => {
          const text = e.target.value;
          updateProgress((p) => saveReflection(p, cardKey, text, new Date()));
        }}
        placeholder="A sentence or two…"
        aria-label={card.prompt}
        className="w-full resize-none rounded-2xl border-2 border-neutral-200 bg-surface p-4 text-[16px] leading-relaxed outline-none focus:border-(--accent)"
      />
      <p className="text-xs text-neutral-400">Saved to your journal on this phone only.</p>
    </div>
  );
}
