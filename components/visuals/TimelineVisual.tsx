"use client";
import { motion } from "motion/react";
import type { VisualOf } from "@/lib/schema";

/** Dates down a vertical line, revealed in order. Events show in the order written in the lesson. */
export function TimelineVisual({ visual }: { visual: VisualOf<"timeline"> }) {
  return (
    <ol className="relative mx-auto w-full max-w-sm">
      <motion.span
        aria-hidden
        className="absolute top-2 bottom-2 left-[5px] w-0.5 origin-top bg-(--accent)/30"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.4 + visual.events.length * 0.12, ease: "easeOut" }}
      />
      {visual.events.map((e, i) => (
        <motion.li
          key={i}
          className="relative flex gap-4 pb-4 last:pb-0"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 + i * 0.12 }}
        >
          <span className="relative z-10 mt-1.5 size-3 shrink-0 rounded-full border-2 border-(--accent) bg-surface" aria-hidden />
          <div>
            <div className="text-sm font-bold text-(--accent) tabular-nums">{e.year}</div>
            <div className="text-[15px] leading-snug text-neutral-700">{e.label}</div>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
