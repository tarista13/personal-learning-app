"use client";
import { motion } from "motion/react";
import { Quote } from "lucide-react";
import type { VisualOf } from "@/lib/schema";

export function QuoteVisual({ visual }: { visual: VisualOf<"quote"> }) {
  return (
    <motion.figure
      className="mx-auto w-full max-w-sm rounded-3xl bg-(--accent)/10 p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
    >
      <Quote size={28} className="mb-3 text-(--accent)" aria-hidden />
      <blockquote className="font-serif text-xl leading-snug text-pretty text-neutral-800">{visual.text}</blockquote>
      <figcaption className="mt-3 text-sm font-medium text-neutral-500">— {visual.author}</figcaption>
    </motion.figure>
  );
}
