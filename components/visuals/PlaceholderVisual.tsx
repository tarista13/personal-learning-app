import type { Visual } from "@/lib/schema";

/** Stand-in for visual kinds that are scheduled for a later phase (bars, timeline, quote). */
export function PlaceholderVisual({ visual }: { visual: Visual }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-dashed border-neutral-300 p-4 text-center text-sm text-neutral-400">
      “{visual.kind}” visual coming soon
    </div>
  );
}
