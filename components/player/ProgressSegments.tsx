"use client";
import { motion } from "motion/react";

/** One segment per card. Segments before `current` are full and the current one animates in. */
export function ProgressSegments({ total, current }: { total: number; current: number }) {
  return (
    <div
      className="flex flex-1 gap-1"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={Math.min(current + 1, total)}
      aria-label="Lesson progress"
    >
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-neutral-200">
          <motion.div
            className="h-full rounded-full bg-(--accent)"
            initial={false}
            animate={{ width: i <= current ? "100%" : "0%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
      ))}
    </div>
  );
}
