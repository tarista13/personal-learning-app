/** "<1 min", "4 min" for durations; with `unit` false just the number ("0", "4"). */
export function formatMinutes(minutes: number, unit = true): string {
  const n = Math.floor(minutes);
  if (unit) return minutes > 0 && n === 0 ? "<1 min" : `${n} min`;
  return `${n}`;
}
