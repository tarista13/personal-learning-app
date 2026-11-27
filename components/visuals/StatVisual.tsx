"use client";
import { motion } from "motion/react";
import type { VisualOf } from "@/lib/schema";

export function StatVisual({ visual }: { visual: VisualOf<"stat"> }) {
  return (
    <div className="flex flex-col items-center text-center">
      <motion.div
        initial={{ y: 16, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="text-6xl font-bold tracking-tight text-(--accent) tabular-nums"
      >
        {visual.value}
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-2 max-w-60 text-sm text-neutral-500"
      >
        {visual.label}
      </motion.div>
    </div>
  );
}
