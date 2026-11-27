"use client";
import { motion } from "motion/react";
import type { VisualOf } from "@/lib/schema";

type Side = VisualOf<"compare">["left"];

function Column({ side, from, accent }: { side: Side; from: number; accent: boolean }) {
  return (
    <motion.div
      initial={{ x: from, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.05 }}
      className={`flex-1 rounded-2xl p-4 ${accent ? "bg-(--accent)/12" : "bg-neutral-100"}`}
    >
      <div className={`mb-2 font-semibold ${accent ? "text-(--accent)" : ""}`}>{side.title}</div>
      <ul className="flex flex-col gap-1.5 text-sm leading-snug text-neutral-700">
        {side.points.map((p, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-current opacity-50" />
            {p}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export function CompareVisual({ visual }: { visual: VisualOf<"compare"> }) {
  return (
    <div className="mx-auto flex w-full max-w-sm items-stretch gap-3">
      <Column side={visual.left} from={-24} accent={false} />
      <Column side={visual.right} from={24} accent />
    </div>
  );
}
