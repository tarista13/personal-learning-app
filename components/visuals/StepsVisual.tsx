"use client";
import { motion } from "motion/react";
import type { VisualOf } from "@/lib/schema";

export function StepsVisual({ visual }: { visual: VisualOf<"steps"> }) {
  return (
    <ol className="mx-auto flex w-full max-w-sm flex-col gap-2">
      {visual.items.map((item, i) => (
        <motion.li
          key={i}
          initial={{ x: -16, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.08 + i * 0.1, type: "spring", stiffness: 260, damping: 24 }}
          className="flex items-center gap-3 rounded-2xl bg-neutral-100 px-4 py-3"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--accent) text-sm font-semibold text-white">
            {i + 1}
          </span>
          <span className="text-[15px] leading-snug">{item}</span>
        </motion.li>
      ))}
    </ol>
  );
}
