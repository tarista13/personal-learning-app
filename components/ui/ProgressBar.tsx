/** A thin bar for "lessons done out of total". Uses the surrounding --accent color. */
export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200"
    >
      <div className="h-full rounded-full bg-(--accent)" style={{ width: `${pct}%` }} />
    </div>
  );
}
