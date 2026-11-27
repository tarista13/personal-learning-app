"use client";
import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import type { CardOf } from "@/lib/schema";

export function RecapCard({ card }: { card: CardOf<"recap"> }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Recap</div>
        <h2 className="text-2xl font-bold tracking-tight">What to remember</h2>
      </div>
      <ul className="flex flex-col gap-3">
        {card.points.map((point, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.12 }}
            className="flex gap-3 rounded-2xl bg-neutral-100 p-4 text-[16px] leading-snug"
          >
            <CheckCircle2 size={22} className="shrink-0 text-(--accent)" aria-hidden />
            {point}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
