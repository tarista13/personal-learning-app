"use client";
import { motion } from "motion/react";
import { Layers } from "lucide-react";
import type { CardOf } from "@/lib/schema";
import { TextCard } from "./TextCard";

/** Optional detail: hidden behind "Go deeper", or skipped with "Skip" / a tap on the right. */
export function DeeperCard({
  card,
  open,
  onOpen,
  onSkip,
}: {
  card: CardOf<"deeper">;
  open: boolean;
  onOpen: () => void;
  onSkip: () => void;
}) {
  if (open) {
    return (
      <motion.div className="flex flex-1 flex-col" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <TextCard label="Going deeper" headline={card.headline} body={card.body} visual={card.visual} />
      </motion.div>
    );
  }
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <div className="flex size-20 items-center justify-center rounded-3xl bg-(--accent)/12 text-(--accent)">
        <Layers size={36} strokeWidth={1.7} aria-hidden />
      </div>
      <div>
        <div className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">Optional</div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance">{card.headline}</h2>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="rounded-2xl bg-(--accent) px-5 py-3.5 font-semibold text-white active:scale-[0.98]"
        >
          Go deeper
        </button>
        <button type="button" onClick={onSkip} className="rounded-2xl px-5 py-3 font-medium text-neutral-500">
          Skip
        </button>
      </div>
    </div>
  );
}
