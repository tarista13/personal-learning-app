"use client";
import { motion } from "motion/react";
import type { VisualOf } from "@/lib/schema";

/** Horizontal bars for comparing amounts. Handles negative values (they grow left from zero). */
export function BarsVisual({ visual }: { visual: VisualOf<"bars"> }) {
  const max = Math.max(...visual.items.map((i) => Math.abs(i.value)), 1);
  const hasNegative = visual.items.some((i) => i.value < 0);
  const fmt = (v: number) => `${v.toLocaleString()}${visual.unit ? (visual.unit.length <= 1 ? visual.unit : ` ${visual.unit}`) : ""}`;
  const top = Math.max(...visual.items.map((i) => i.value));

  return (
    <ul className="mx-auto flex w-full max-w-sm flex-col gap-3" aria-label="Bar chart">
      {visual.items.map((item, i) => {
        const pct = (Math.abs(item.value) / max) * (hasNegative ? 50 : 100);
        return (
          <li key={i}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="text-neutral-600">{item.label}</span>
              <span className="font-semibold tabular-nums">{fmt(item.value)}</span>
            </div>
            <div className="relative h-3 overflow-hidden rounded-full bg-neutral-100">
              <motion.div
                className={`absolute top-0 h-full rounded-full ${item.value === top ? "bg-(--accent)" : "bg-(--accent)/45"}`}
                style={hasNegative ? (item.value < 0 ? { right: "50%" } : { left: "50%" }) : { left: 0 }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
