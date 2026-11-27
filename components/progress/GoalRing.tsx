"use client";
import { motion } from "motion/react";

/** A ring showing minutes today against the daily goal. */
export function GoalRing({ minutes, goal, size = 112 }: { minutes: number; goal: number; size?: number }) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const fraction = Math.min(1, goal > 0 ? minutes / goal : 0);
  const met = minutes >= goal;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-neutral-200" />
        {fraction > 0 && (
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            className={met ? "stroke-emerald-500" : "stroke-neutral-900"}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: fraction }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-3xl font-bold tabular-nums">{Math.floor(minutes)}</span>
        <span className="mt-1 text-xs text-neutral-500">of {goal} min</span>
      </div>
    </div>
  );
}
