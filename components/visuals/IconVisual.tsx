"use client";
import { motion } from "motion/react";
import { LucideIcon } from "../LucideIcon";
import type { VisualOf } from "@/lib/schema";

export function IconVisual({ visual }: { visual: VisualOf<"icon"> }) {
  return (
    <div className="flex justify-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.05 }}
        className="flex size-32 items-center justify-center rounded-[2rem] bg-(--accent)/12 text-(--accent)"
      >
        <LucideIcon name={visual.icon} size={64} strokeWidth={1.6} />
      </motion.div>
    </div>
  );
}
